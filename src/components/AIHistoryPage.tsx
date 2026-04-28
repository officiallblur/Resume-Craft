import React, { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { useAuth } from '../lib/AuthContext';
import { History, Sparkles, Mail, FileText } from 'lucide-react';
import { motion } from 'motion/react';

export default function AIHistoryPage() {
  const { user } = useAuth();
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchHistory = async () => {
      try {
        const q = query(
          collection(db, 'aiHistory'),
          where('userId', '==', user.uid),
          orderBy('timestamp', 'desc'),
          limit(50)
        );
        const querySnapshot = await getDocs(q);
        const docs = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setHistory(docs);
      } catch (error) {
        console.error('Error fetching AI history:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [user]);

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'enhancement': return <Sparkles className="w-4 h-4 text-primary" />;
      case 'suggestion': return <FileText className="w-4 h-4 text-tertiary" />;
      case 'cover-letter': return <Mail className="w-4 h-4 text-secondary" />;
      default: return <History className="w-4 h-4" />;
    }
  };

  if (loading) return <div className="p-8">Loading AI history...</div>;

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-extrabold text-primary font-headline">AI Interaction History</h1>

      <div className="space-y-4">
        {history.length === 0 ? (
          <div className="p-12 bg-surface-container-low rounded-xl text-center">
            <History className="w-12 h-12 text-on-surface-variant/20 mx-auto mb-4" />
            <p className="text-on-surface-variant">No AI history found yet.</p>
          </div>
        ) : (
          history.map((item) => (
            <motion.div 
              key={item.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-surface-container-lowest p-6 rounded-xl shadow-sm border border-outline-variant"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-surface-container rounded-lg">
                  {getTypeIcon(item.type)}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-primary capitalize">{item.type.replace('-', ' ')}</h3>
                  <p className="text-[10px] text-on-surface-variant">{item.timestamp?.toDate().toLocaleString()}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Prompt/Context</h4>
                  <div className="p-4 bg-surface-container-low rounded-lg text-xs text-on-surface italic">
                    {item.prompt.length > 200 ? item.prompt.substring(0, 200) + '...' : item.prompt}
                  </div>
                </div>
                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">AI Response</h4>
                  <div className="p-4 bg-primary/5 border border-primary/10 rounded-lg text-xs text-on-surface leading-relaxed">
                    {item.response.length > 300 ? item.response.substring(0, 300) + '...' : item.response}
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
