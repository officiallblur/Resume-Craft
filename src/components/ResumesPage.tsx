import React, { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { useAuth } from '../lib/AuthContext';
import { FileText, Trash2, Eye, Edit, Share2, Check, AlertTriangle, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';

export default function ResumesPage() {
  const { user } = useAuth();
  const [resumes, setResumes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [sharedId, setSharedId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    const fetchResumes = async () => {
      try {
        const q = query(
          collection(db, 'resumes'),
          where('userId', '==', user.uid),
          orderBy('updatedAt', 'desc')
        );
        const querySnapshot = await getDocs(q);
        const docs = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setResumes(docs);
      } catch (error) {
        console.error('Error fetching resumes:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchResumes();
  }, [user]);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteDoc(doc(db, 'resumes', deleteId));
      setResumes(resumes.filter(r => r.id !== deleteId));
      setDeleteId(null);
    } catch (error) {
      console.error('Error deleting resume:', error);
    }
  };

  const handleShare = (id: string) => {
    const shareUrl = `${window.location.origin}/preview?id=${id}`;
    navigator.clipboard.writeText(shareUrl);
    setSharedId(id);
    setTimeout(() => setSharedId(null), 2000);
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-extrabold text-primary font-headline">My Resumes</h1>
        <Link to="/" className="bg-primary text-on-primary px-6 py-2 rounded-lg font-bold shadow-lg">
          Create New
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {resumes.length === 0 ? (
          <div className="col-span-full p-12 bg-surface-container-low rounded-xl text-center">
            <FileText className="w-12 h-12 text-on-surface-variant/20 mx-auto mb-4" />
            <p className="text-on-surface-variant">No resumes found. Start by creating one!</p>
          </div>
        ) : (
          resumes.map((resume) => (
            <motion.div 
              key={resume.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-surface-container-lowest p-6 rounded-xl shadow-sm border border-outline-variant group relative overflow-hidden"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-primary/5 rounded-lg">
                  <FileText className="w-6 h-6 text-primary" />
                </div>
                <div className="flex gap-1">
                  <button 
                    onClick={() => handleShare(resume.id)}
                    className="p-2 text-on-surface-variant hover:text-primary transition-colors relative"
                    title="Share Resume"
                  >
                    {sharedId === resume.id ? (
                      <Check className="w-4 h-4 text-success" />
                    ) : (
                      <Share2 className="w-4 h-4" />
                    )}
                    <AnimatePresence>
                      {sharedId === resume.id && (
                        <motion.span
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="absolute -top-8 left-1/2 -translate-x-1/2 bg-surface-container-highest text-on-surface text-[10px] px-2 py-1 rounded whitespace-nowrap"
                        >
                          Link Copied!
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </button>
                  <button 
                    onClick={() => setDeleteId(resume.id)}
                    className="p-2 text-on-surface-variant hover:text-error transition-colors"
                    title="Delete Resume"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <h3 className="text-lg font-bold text-primary mb-1">{resume.name}</h3>
              <p className="text-xs text-on-surface-variant mb-6">
                Last updated: {resume.updatedAt?.toDate().toLocaleDateString()}
              </p>
              <div className="flex gap-2">
                <Link 
                  to={`/preview?id=${resume.id}`}
                  className="flex-1 flex items-center justify-center gap-2 py-2 bg-surface-container-high text-on-surface text-sm font-bold rounded-lg hover:bg-surface-container transition-colors"
                >
                  <Eye className="w-4 h-4" /> Preview
                </Link>
                <Link 
                  to={`/?id=${resume.id}`}
                  className="flex-1 flex items-center justify-center gap-2 py-2 bg-primary/10 text-primary text-sm font-bold rounded-lg hover:bg-primary/20 transition-colors"
                >
                  <Edit className="w-4 h-4" /> Edit
                </Link>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteId && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteId(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-surface-container-lowest p-8 rounded-2xl shadow-2xl border border-outline-variant max-w-md w-full relative z-10"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-error/10 rounded-full">
                  <AlertTriangle className="w-6 h-6 text-error" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-on-surface">Delete Resume?</h3>
                  <p className="text-on-surface-variant text-sm">This action cannot be undone. All data for this resume will be permanently removed.</p>
                </div>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteId(null)}
                  className="flex-1 py-3 px-4 rounded-xl font-bold text-on-surface-variant hover:bg-surface-container transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 py-3 px-4 rounded-xl font-bold bg-error text-white shadow-lg shadow-error/20 hover:bg-error/90 transition-colors"
                >
                  Delete Permanently
                </button>
              </div>

              <button 
                onClick={() => setDeleteId(null)}
                className="absolute top-4 right-4 p-2 text-on-surface-variant hover:text-on-surface transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
