import { Injectable, BadRequestException, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { KycProvider, KycStatus } from '@prisma/client';
import { PrismaService } from '../prisma.service';

interface KycVerificationRequest {
  userId: string;
  documentType: string;
  documentFrontImage: string;
  documentBackImage?: string;
  selfieImage: string;
  documentNumber?: string;
}

interface KycVerificationResult {
  verified: boolean;
  age?: number;
  documentData?: any;
  livenessScore?: number;
  rejectionReason?: string;
}

@Injectable()
export class KycService {
  private provider: KycProvider;

  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
  ) {
    this.provider = (config.get('KYC_PROVIDER') || 'MOCK') as KycProvider;
  }

  async initiateVerification(data: KycVerificationRequest) {
    const user = await this.prisma.user.findUnique({
      where: { id: data.userId },
      include: { kyc: true },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    // Check for existing approved KYC
    const existingApproved = user.kyc.find(k => k.status === KycStatus.APPROVED);
    if (existingApproved && existingApproved.expiresAt && existingApproved.expiresAt > new Date()) {
      return existingApproved;
    }

    // Create new KYC record
    const kyc = await this.prisma.kyc.create({
      data: {
        userId: data.userId,
        provider: this.provider,
        status: KycStatus.IN_PROGRESS,
        documentType: data.documentType,
        documentNumber: data.documentNumber,
        documentFrontUrl: data.documentFrontImage,
        documentBackUrl: data.documentBackImage,
        selfieUrl: data.selfieImage,
      },
    });

    // Process verification based on provider
    const result = await this.processVerification(kyc.id, data);

    return this.updateKycStatus(kyc.id, result);
  }

  private async processVerification(
    kycId: string,
    data: KycVerificationRequest,
  ): Promise<KycVerificationResult> {
    switch (this.provider) {
      case KycProvider.MOCK:
        return this.mockVerification(data);
      case KycProvider.PERSONA:
        return this.personaVerification(data);
      case KycProvider.TRULIOO:
        return this.truliooVerification(data);
      default:
        return this.mockVerification(data);
    }
  }

  private async mockVerification(data: KycVerificationRequest): Promise<KycVerificationResult> {
    // Mock verification for development
    const user = await this.prisma.user.findUnique({
      where: { id: data.userId },
    });

    if (!user?.dateOfBirth) {
      return {
        verified: false,
        rejectionReason: 'Date of birth not provided',
      };
    }

    const age = this.calculateAge(user.dateOfBirth);
    const isAgeVerified = age >= 21;

    return {
      verified: isAgeVerified,
      age,
      livenessScore: isAgeVerified ? 0.95 : 0.3,
      rejectionReason: isAgeVerified ? undefined : 'Under minimum age requirement',
      documentData: {
        firstName: user.firstName,
        lastName: user.lastName,
        dateOfBirth: user.dateOfBirth,
        documentNumber: data.documentNumber || 'MOCK123456',
      },
    };
  }

  private async personaVerification(data: KycVerificationRequest): Promise<KycVerificationResult> {
    // Integration with Persona API
    const apiKey = this.config.get('PERSONA_API_KEY');
    const templateId = this.config.get('PERSONA_TEMPLATE_ID');

    if (!apiKey || !templateId) {
      throw new Error('Persona API credentials not configured');
    }

    // TODO: Implement actual Persona API call
    // For now, fallback to mock
    return this.mockVerification(data);
  }

  private async truliooVerification(data: KycVerificationRequest): Promise<KycVerificationResult> {
    // Integration with Trulioo API
    const apiKey = this.config.get('TRULIOO_API_KEY');
    const apiSecret = this.config.get('TRULIOO_API_SECRET');

    if (!apiKey || !apiSecret) {
      throw new Error('Trulioo API credentials not configured');
    }

    // TODO: Implement actual Trulioo API call
    // For now, fallback to mock
    return this.mockVerification(data);
  }

  private async updateKycStatus(kycId: string, result: KycVerificationResult) {
    const status = result.verified ? KycStatus.APPROVED : KycStatus.REJECTED;
    const expiresAt = result.verified 
      ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1 year
      : undefined;

    const kyc = await this.prisma.kyc.update({
      where: { id: kycId },
      data: {
        status,
        livenessScore: result.livenessScore,
        providerData: result.documentData,
        rejectionReason: result.rejectionReason,
        expiresAt,
      },
    });

    if (result.verified) {
      await this.prisma.user.update({
        where: { id: kyc.userId },
        data: { ageVerifiedAt: new Date() },
      });

      // Create audit log
      await this.prisma.auditLog.create({
        data: {
          userId: kyc.userId,
          action: 'KYC_APPROVED',
          entity: 'kyc',
          entityId: kycId,
          changes: { age: result.age },
        },
      });
    }

    return kyc;
  }

  async verifyAgeForOrder(userId: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        kyc: {
          where: { status: KycStatus.APPROVED },
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    if (!user || user.kyc.length === 0) {
      return false;
    }

    const kyc = user.kyc[0];
    if (kyc.expiresAt && kyc.expiresAt < new Date()) {
      return false;
    }

    return true;
  }

  async verifyDeliveryHandoff(
    orderId: string,
    idScanImage: string,
    selfieImage: string,
  ): Promise<boolean> {
    // Verify ID and selfie match for delivery handoff
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { user: true },
    });

    if (!order) {
      throw new BadRequestException('Order not found');
    }

    // In production, this would call the KYC provider's face matching API
    const matchScore = 0.92; // Mock score

    if (matchScore < 0.8) {
      throw new ForbiddenException('ID verification failed at delivery');
    }

    // Store proof of delivery
    await this.prisma.delivery.update({
      where: { orderId },
      data: {
        idScanUrl: idScanImage,
        selfieProofUrl: selfieImage,
        recipientAge: this.calculateAge(order.user.dateOfBirth!),
      },
    });

    return true;
  }

  private calculateAge(birthDate: Date): number {
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  }
}