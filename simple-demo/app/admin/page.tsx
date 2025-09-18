'use client';

import { useState } from 'react';

interface DriverApplication {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  submittedAt: string;
  status: 'pending' | 'approved' | 'rejected';
  documents: {
    license: string;
    insurance: string;
    registration: string;
  };
  faceVerification: {
    imageUrl: string;
    confidence: number;
    verified: boolean;
  };
}

// Mock data for demo
const mockApplications: DriverApplication[] = [
  {
    id: '1',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@email.com',
    phone: '+1 (555) 123-4567',
    submittedAt: '2024-01-15T10:30:00Z',
    status: 'pending',
    documents: {
      license: '/docs/john-license.jpg',
      insurance: '/docs/john-insurance.pdf',
      registration: '/docs/john-registration.pdf'
    },
    faceVerification: {
      imageUrl: '/photos/john-face.jpg',
      confidence: 96.5,
      verified: true
    }
  },
  {
    id: '2',
    firstName: 'Sarah',
    lastName: 'Smith',
    email: 'sarah.smith@email.com',
    phone: '+1 (555) 987-6543',
    submittedAt: '2024-01-14T15:45:00Z',
    status: 'pending',
    documents: {
      license: '/docs/sarah-license.jpg',
      insurance: '/docs/sarah-insurance.pdf',
      registration: '/docs/sarah-registration.pdf'
    },
    faceVerification: {
      imageUrl: '/photos/sarah-face.jpg',
      confidence: 98.2,
      verified: true
    }
  }
];

export default function AdminPage() {
  const [applications, setApplications] = useState<DriverApplication[]>(mockApplications);
  const [selectedApp, setSelectedApp] = useState<DriverApplication | null>(null);

  const handleApprove = (id: string) => {
    setApplications(apps => 
      apps.map(app => 
        app.id === id 
          ? { ...app, status: 'approved' as const }
          : app
      )
    );
    alert('Driver approved! Notification sent to driver.');
  };

  const handleReject = (id: string) => {
    setApplications(apps => 
      apps.map(app => 
        app.id === id 
          ? { ...app, status: 'rejected' as const }
          : app
      )
    );
    alert('Driver application rejected. Notification sent to driver.');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-400 bg-yellow-900/20';
      case 'approved': return 'text-green-400 bg-green-900/20';
      case 'rejected': return 'text-red-400 bg-red-900/20';
      default: return 'text-gray-400 bg-gray-900/20';
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="bg-gray-950 border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-3xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
                Vape Runners Admin
              </h1>
              <span className="text-2xl">⚡</span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-400">Admin Dashboard</span>
              <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-cyan-600 rounded-xl flex items-center justify-center">
                <span className="text-white text-lg">👤</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Pending Applications</p>
                <p className="text-3xl font-bold text-yellow-400">
                  {applications.filter(app => app.status === 'pending').length}
                </p>
              </div>
              <span className="text-4xl">⏳</span>
            </div>
          </div>
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Approved Drivers</p>
                <p className="text-3xl font-bold text-green-400">
                  {applications.filter(app => app.status === 'approved').length}
                </p>
              </div>
              <span className="text-4xl">✅</span>
            </div>
          </div>
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Rejected Applications</p>
                <p className="text-3xl font-bold text-red-400">
                  {applications.filter(app => app.status === 'rejected').length}
                </p>
              </div>
              <span className="text-4xl">❌</span>
            </div>
          </div>
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Applications</p>
                <p className="text-3xl font-bold text-cyan-400">{applications.length}</p>
              </div>
              <span className="text-4xl">📊</span>
            </div>
          </div>
        </div>

        {/* Applications Table */}
        <div className="bg-gray-900 border border-gray-700 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-700">
            <h2 className="text-xl font-bold text-white">Driver Applications</h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-800">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Driver
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Submitted
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Face Verification
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-gray-800/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-cyan-600 rounded-full flex items-center justify-center">
                          <span className="text-white font-semibold">
                            {app.firstName[0]}{app.lastName[0]}
                          </span>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-white">
                            {app.firstName} {app.lastName}
                          </div>
                          <div className="text-sm text-gray-400">ID: {app.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-300">{app.email}</div>
                      <div className="text-sm text-gray-400">{app.phone}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                      {formatDate(app.submittedAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          app.faceVerification.verified 
                            ? 'bg-green-900/20 text-green-400' 
                            : 'bg-red-900/20 text-red-400'
                        }`}>
                          {app.faceVerification.verified ? 'Verified' : 'Failed'}
                        </span>
                        <span className="text-xs text-gray-400">
                          {app.faceVerification.confidence}%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusColor(app.status)}`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setSelectedApp(app)}
                          className="text-cyan-400 hover:text-cyan-300 transition-colors"
                        >
                          Review
                        </button>
                        {app.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleApprove(app.id)}
                              className="text-green-400 hover:text-green-300 transition-colors"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleReject(app.id)}
                              className="text-red-400 hover:text-red-300 transition-colors"
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Application Review Modal */}
      {selectedApp && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-gray-900 border border-gray-700 rounded-3xl p-8 max-w-4xl w-full mx-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-bold text-white">
                {selectedApp.firstName} {selectedApp.lastName}
              </h2>
              <button
                onClick={() => setSelectedApp(null)}
                className="text-gray-400 hover:text-white text-3xl transition-colors"
              >
                ×
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Personal Information */}
              <div className="space-y-6">
                <div className="bg-gray-800/50 rounded-2xl p-6">
                  <h3 className="text-xl font-semibold text-white mb-4">Personal Information</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm text-gray-400">Full Name</label>
                      <p className="text-white">{selectedApp.firstName} {selectedApp.lastName}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-400">Email</label>
                      <p className="text-white">{selectedApp.email}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-400">Phone</label>
                      <p className="text-white">{selectedApp.phone}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-400">Submitted</label>
                      <p className="text-white">{formatDate(selectedApp.submittedAt)}</p>
                    </div>
                  </div>
                </div>

                {/* Documents */}
                <div className="bg-gray-800/50 rounded-2xl p-6">
                  <h3 className="text-xl font-semibold text-white mb-4">Documents</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-gray-700/50 rounded-xl">
                      <span className="text-white">Driver's License</span>
                      <button className="text-cyan-400 hover:text-cyan-300 transition-colors">
                        📄 View
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-700/50 rounded-xl">
                      <span className="text-white">Insurance</span>
                      <button className="text-cyan-400 hover:text-cyan-300 transition-colors">
                        📄 View
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-700/50 rounded-xl">
                      <span className="text-white">Vehicle Registration</span>
                      <button className="text-cyan-400 hover:text-cyan-300 transition-colors">
                        📄 View
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Face Verification */}
              <div className="space-y-6">
                <div className="bg-gray-800/50 rounded-2xl p-6">
                  <h3 className="text-xl font-semibold text-white mb-4">Face Verification</h3>
                  
                  <div className="text-center mb-6">
                    <div className="w-48 h-48 mx-auto bg-gray-700 rounded-2xl flex items-center justify-center mb-4">
                      <span className="text-8xl">👤</span>
                    </div>
                    <p className="text-gray-400 text-sm">Face verification photo</p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Verification Status</span>
                      <span className={`px-3 py-1 rounded-full text-sm ${
                        selectedApp.faceVerification.verified 
                          ? 'bg-green-900/20 text-green-400' 
                          : 'bg-red-900/20 text-red-400'
                      }`}>
                        {selectedApp.faceVerification.verified ? 'Verified' : 'Failed'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Confidence Score</span>
                      <span className="text-white font-semibold">
                        {selectedApp.faceVerification.confidence}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                {selectedApp.status === 'pending' && (
                  <div className="space-y-4">
                    <button
                      onClick={() => {
                        handleApprove(selectedApp.id);
                        setSelectedApp(null);
                      }}
                      className="w-full bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 text-white py-4 rounded-xl font-bold text-lg transition-all shadow-2xl shadow-green-500/30 transform hover:scale-105"
                    >
                      ✅ Approve Driver
                    </button>
                    <button
                      onClick={() => {
                        handleReject(selectedApp.id);
                        setSelectedApp(null);
                      }}
                      className="w-full bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white py-4 rounded-xl font-bold text-lg transition-all shadow-2xl shadow-red-500/30 transform hover:scale-105"
                    >
                      ❌ Reject Application
                    </button>
                  </div>
                )}

                {selectedApp.status !== 'pending' && (
                  <div className="text-center p-4 bg-gray-700/30 rounded-xl">
                    <p className="text-gray-400">
                      Application status: <span className="capitalize text-white">{selectedApp.status}</span>
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}