import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiClient } from '../lib/api';
import { Chatbot, Document } from '../types';
import { Upload, Link as LinkIcon, FileText, CheckCircle, XCircle, Loader, ArrowRight, Trash2 } from 'lucide-react';

export function ChatbotSetup() {
  const { id } = useParams<{ id: string }>();
  const [chatbot, setChatbot] = useState<Chatbot | null>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadChatbot();
      loadDocuments();
    }
  }, [id]);

  // Poll for document status updates when there are processing documents
  useEffect(() => {
    const hasProcessingDocs = documents.some(doc => doc.status === 'processing');
    
    if (!hasProcessingDocs) {
      return; // No need to poll if nothing is processing
    }

    const pollInterval = setInterval(() => {
      loadDocuments();
    }, 3000); // Poll every 3 seconds

    return () => clearInterval(pollInterval);
  }, [documents, id]);

  const loadChatbot = async () => {
    try {
      const { chatbot: data } = await apiClient.getChatbot(id!);
      setChatbot(data);
    } catch (error) {
      console.error('Error loading chatbot:', error);
    }
  };

  const loadDocuments = async () => {
    try {
      const { documents: data } = await apiClient.getDocuments(id!);
      setDocuments(data || []);
    } catch (error) {
      console.error('Error loading documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        await apiClient.uploadDocument(id!, file);
      }
      await loadDocuments();
    } catch (error: any) {
      alert(error.message || 'Failed to upload file');
    } finally {
      setUploading(false);
      e.target.value = ''; // Reset input
    }
  };

  const handleUrlSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;

    setUploading(true);
    try {
      await apiClient.addUrlDocument(id!, urlInput.trim());
      setUrlInput('');
      setShowUrlInput(false);
      await loadDocuments();
    } catch (error: any) {
      alert(error.message || 'Failed to add URL');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteDocument = async (documentId: string, documentName: string) => {
    if (!window.confirm(`Are you sure you want to delete "${documentName}"?\n\nThis will permanently remove:\n- The document\n- All associated chunks\n- All vectors from the vector database\n\nThis action cannot be undone.`)) {
      return;
    }

    setDeleting(documentId);
    try {
      await apiClient.deleteDocument(documentId);
      await loadDocuments();
    } catch (error: any) {
      alert(error.message || 'Failed to delete document');
    } finally {
      setDeleting(null);
    }
  };

  const canProceed = documents.some(doc => doc.status === 'completed') && documents.length > 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Setup: {chatbot?.name}</h1>
        <p className="text-gray-600 mt-1">Upload your knowledge base to train the chatbot</p>
      </div>

      {/* Upload Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Upload Knowledge Base</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <label className="relative flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <Upload className="w-10 h-10 mb-3 text-gray-400" />
              <p className="mb-2 text-sm text-gray-500">
                <span className="font-semibold">Click to upload</span> or drag and drop
              </p>
              <p className="text-xs text-gray-500">PDF, TXT files (MAX. 10MB)</p>
            </div>
            <input
              type="file"
              className="hidden"
              accept=".pdf,.txt"
              multiple
              onChange={handleFileUpload}
              disabled={uploading}
            />
          </label>

          <button
            onClick={() => setShowUrlInput(!showUrlInput)}
            className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors"
          >
            <LinkIcon className="w-10 h-10 mb-3 text-gray-400" />
            <p className="mb-2 text-sm text-gray-500 font-semibold">Add Website URL</p>
            <p className="text-xs text-gray-500">Scrape website content</p>
          </button>
        </div>

        {showUrlInput && (
          <form onSubmit={handleUrlSubmit} className="mb-4">
            <div className="flex gap-2">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://example.com"
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
              <button
                type="submit"
                disabled={uploading}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                Add
              </button>
            </div>
          </form>
        )}

        {uploading && (
          <div className="text-center py-4">
            <Loader className="h-6 w-6 animate-spin text-blue-600 mx-auto" />
            <p className="text-sm text-gray-600 mt-2">Processing...</p>
          </div>
        )}
      </div>

      {/* Documents List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Uploaded Documents</h2>

        {loading ? (
          <div className="text-center py-8">
            <Loader className="h-8 w-8 animate-spin text-gray-400 mx-auto" />
          </div>
        ) : documents.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p>No documents uploaded yet</p>
            <p className="text-sm mt-2">Upload PDFs, text files, or add website URLs to get started</p>
          </div>
        ) : (
          <div className="space-y-3">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="font-medium text-gray-900">{doc.name}</p>
                    <p className="text-sm text-gray-500">
                      {doc.type.toUpperCase()} • {doc.chunk_count} chunks
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {doc.status === 'processing' && (
                    <div className="flex items-center gap-2 text-yellow-600">
                      <Loader className="h-4 w-4 animate-spin" />
                      <span className="text-sm">
                        Processing{doc.chunk_count > 0 ? ` (${doc.chunk_count} chunks)` : ''}
                      </span>
                    </div>
                  )}
                  {doc.status === 'completed' && (
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle className="h-4 w-4" />
                      <span className="text-sm">Ready ({doc.chunk_count} chunks)</span>
                    </div>
                  )}
                  {doc.status === 'failed' && (
                    <div className="flex items-center gap-2 text-red-600">
                      <XCircle className="h-4 w-4" />
                      <span className="text-sm">Failed</span>
                    </div>
                  )}
                  <button
                    onClick={() => handleDeleteDocument(doc.id, doc.name)}
                    disabled={deleting === doc.id || doc.status === 'processing'}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Delete document"
                  >
                    {deleting === doc.id ? (
                      <Loader className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Next Step */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-gray-900 mb-1">Next Steps</h3>
            <p className="text-sm text-gray-600">
              {canProceed
                ? 'Documents are processed. You can now customize your chatbot or test it!'
                : 'Upload at least one document and wait for processing to complete.'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {canProceed && chatbot?.api_key && (
              <a
                href={`/chat/${chatbot.api_key}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center gap-2"
              >
                Test Chat
              </a>
            )}
            <Link
              to={`/chatbots/${id}/customize`}
              className={`px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                canProceed
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
              onClick={(e) => {
                if (!canProceed) {
                  e.preventDefault();
                }
              }}
            >
              Customize
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

