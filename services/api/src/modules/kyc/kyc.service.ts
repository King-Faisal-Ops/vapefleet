import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { KycProvider } from './providers/kyc.provider';
import { StartKycDto } from './dto/start-kyc.dto';
import { KycStatus } from '@prisma/client';

@Injectable()
export class KycService {
  constructor(
    private prisma: PrismaService,
    private kycProvider: KycProvider,
  ) {}

  async startVerification(userId: string, dto: StartKycDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { kyc: true },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    if (user.kyc?.status === KycStatus.APPROVED) {
      return { status: 'already_verified', kyc: user.kyc };
    }

    const session = await this.kycProvider.createSession({
      userId,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      dateOfBirth: user.dateOfBirth,
      verificationType: dto.verificationType,
    });

    await this.prisma.kyc.upsert({
      where: { userId },
      create: {
        userId,
        status: KycStatus.IN_PROGRESS,
        provider: this.kycProvider.name,
        providerSessionId: session.sessionId,
      },
      update: {
        status: KycStatus.IN_PROGRESS,
        providerSessionId: session.sessionId,
      },
    });

    return {
      sessionId: session.sessionId,
      sessionUrl: session.sessionUrl,
      status: 'session_created',
    };
  }

  async handleWebhook(payload: any) {
    const result = await this.kycProvider.processWebhook(payload);

    if (!result.userId) {
      throw new BadRequestException('Invalid webhook payload');
    }

    const kyc = await this.prisma.kyc.findUnique({
      where: { userId: result.userId },
    });

    if (!kyc) {
      throw new BadRequestException('KYC record not found');
    }

    const updateData: any = {
      status: result.status,
      ageVerified: result.ageVerified,
      identityVerified: result.identityVerified,
    };

    if (result.status === KycStatus.APPROVED) {
      updateData.verifiedAt = new Date();
      updateData.expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);
    }

    if (result.status === KycStatus.REJECTED) {
      updateData.rejectionReason = result.rejectionReason;
    }

    if (result.documents) {
      updateData.selfieUrl = result.documents.selfieUrl;
      updateData.idFrontUrl = result.documents.idFrontUrl;
      updateData.idBackUrl = result.documents.idBackUrl;
      updateData.mrzData = result.documents.mrzData;
    }

    await this.prisma.kyc.update({
      where: { id: kyc.id },
      data: updateData,
    });

    await this.prisma.auditLog.create({
      data: {
        userId: result.userId,
        action: 'KYC_UPDATE',
        entityType: 'kyc',
        entityId: kyc.id,
        newValues: updateData,
      },
    });

    return { status: 'webhook_processed' };
  }

  async checkStatus(userId: string) {
    const kyc = await this.prisma.kyc.findUnique({
      where: { userId },
    });

    if (!kyc) {
      return { status: 'not_started' };
    }

    return {
      status: kyc.status,
      ageVerified: kyc.ageVerified,
      identityVerified: kyc.identityVerified,
      verifiedAt: kyc.verifiedAt,
      expiresAt: kyc.expiresAt,
    };
  }

  async verifyDeliveryHandoff(orderId: string, data: any) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { user: { include: { kyc: true } } },
    });

    if (!order) {
      throw new BadRequestException('Order not found');
    }

    const verificationResult = await this.kycProvider.verifyDocument({
      documentImage: data.idScanImage,
      selfieImage: data.selfieImage,
      expectedName: `${order.user.firstName} ${order.user.lastName}`,
      expectedDob: order.user.dateOfBirth,
    });

    if (!verificationResult.ageVerified || !verificationResult.matchConfidence) {
      throw new BadRequestException('Age verification failed at delivery');
    }

    await this.prisma.deliveryProof.create({
      data: {
        orderId,
        idScanUrl: data.idScanUrl,
        selfieUrl: data.selfieUrl,
        signatureUrl: data.signatureUrl,
        idVerified: verificationResult.documentVerified,
        ageVerified: verificationResult.ageVerified,
        recipientName: verificationResult.extractedName,
        recipientDob: verificationResult.extractedDob,
        verificationNotes: verificationResult.notes,
        lat: data.lat,
        lng: data.lng,
      },
    });

    return {
      verified: true,
      ageConfirmed: verificationResult.ageVerified,
      identityConfirmed: verificationResult.matchConfidence > 0.9,
    };
  }
}