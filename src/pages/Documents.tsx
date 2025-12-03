import { useState } from 'react';
import { FileText, Upload, Link as LinkIcon, Trash2 } from 'lucide-react';

export function Documents() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Documents</h1>
          <p className="text-gray-600 mt-1">Upload and manage your knowledge base</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
        <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Document Management</h3>
        <p className="text-gray-600 mb-6">Upload PDFs, text files, or add website URLs to train your chatbot</p>
        <div className="flex items-center justify-center gap-4">
          <button className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors">
            <Upload className="h-5 w-5" />
            Upload Files
          </button>
          <button className="inline-flex items-center gap-2 bg-gray-100 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-200 transition-colors">
            <LinkIcon className="h-5 w-5" />
            Add URL
          </button>
        </div>
      </div>

      <p className="text-sm text-gray-500 text-center">
        Document upload and processing will be implemented in the next phase
      </p>
    </div>
  );
}

