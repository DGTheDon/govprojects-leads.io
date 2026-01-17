import React, { useState } from 'react';
import { Lead } from '../types';
import { X, ExternalLink, Mail, Phone, CheckCircle2, AlertCircle, Bookmark, Download, Globe, Sparkles, Loader2 } from 'lucide-react';

interface SideSheetProps {
  lead: Lead | null;
  isOpen: boolean;
  isSaved: boolean;
  onClose: () => void;
  onExport: (lead: Lead) => void;
  onToggleSave: (lead: Lead) => void;
}

const SideSheet: React.FC<SideSheetProps> = ({ lead: initialLead, isOpen, isSaved, onClose, onExport, onToggleSave }) => {
  const [lead, setLead] = React.useState<Lead | null>(initialLead);
  const [isEnriching, setIsEnriching] = useState(false);
  const [hasEnriched, setHasEnriched] = useState(false);

  // Sync state when prop changes
  React.useEffect(() => {
    setLead(initialLead);
    setIsEnriching(false);
    setHasEnriched(false);
  }, [initialLead]);

  if (!lead) return null;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const handleEnrich = () => {
      setIsEnriching(true);
      // Simulate API call
      setTimeout(() => {
          setIsEnriching(false);
          setHasEnriched(true);
          // Simulate updated data
          setLead(prev => prev ? ({
              ...prev,
              contact_verified: true,
              stock_ticker: prev.stock_ticker || 'TUR', // Mock enrichment
              is_publicly_traded: true,
              contact_info: {
                  ...prev.contact_info,
                  email: prev.contact_info.email || 'enriched_contact@company.com',
                  email_verified: true
              }
          }) : null);
      }, 2000);
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-30 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      {/* Sheet */}
      <div 
        className={`fixed top-0 right-0 h-full w-full md:w-[480px] bg-white shadow-2xl z-40 transform transition-transform duration-300 ease-out flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-start justify-between bg-white shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">{lead.project_type}</span>
                {lead.is_new && <span className="bg-blue-100 text-blue-700 text-[10px] px-1.5 py-0.5 rounded font-bold">NEW</span>}
            </div>
            <h2 className="text-lg font-bold text-gray-900 leading-tight">{lead.project_title}</h2>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
            
            {/* Key Stats */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                    <div className="text-xs text-gray-500 uppercase mb-1">Contract Value</div>
                    <div className="text-xl font-bold text-navy-800 font-mono">{formatCurrency(lead.value)}</div>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                    <div className="text-xs text-gray-500 uppercase mb-1">Award Date</div>
                    <div className="text-lg font-semibold text-gray-900">{new Date(lead.award_date).toLocaleDateString()}</div>
                </div>
                <div className="col-span-2 bg-gray-50 p-3 rounded-lg border border-gray-100">
                     <div className="text-xs text-gray-500 uppercase mb-1">Agency</div>
                     <div className="font-semibold text-gray-900">{lead.agency}</div>
                     {lead.sub_agency && <div className="text-sm text-gray-600">{lead.sub_agency}</div>}
                </div>
            </div>

            <hr className="border-gray-100" />

            {/* Contractor Details */}
            <section>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">Contractor Details</h3>
                    
                    {/* Enrichment Action / Badge */}
                    {!hasEnriched && !lead.contact_verified ? (
                         <button 
                            onClick={handleEnrich}
                            disabled={isEnriching}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs font-bold rounded-full shadow hover:shadow-lg transition-all disabled:opacity-70"
                         >
                            {isEnriching ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                            {isEnriching ? 'Enriching...' : 'Enrich with AI'}
                         </button>
                    ) : (
                        <span className="flex items-center gap-1.5 px-2 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full border border-indigo-100">
                            <Sparkles size={12} />
                            AI Enriched
                        </span>
                    )}
                </div>
                
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                    <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-start">
                        <div>
                            <div className="font-bold text-lg text-gray-900">{lead.contractor_name}</div>
                            <div className="text-sm text-gray-500">{lead.location_city}, {lead.location_state}</div>
                        </div>
                         {lead.is_publicly_traded && (
                            <span className="inline-flex items-center px-2 py-1 rounded bg-green-50 text-green-700 text-xs font-medium border border-green-100">
                                ${lead.stock_ticker}
                            </span>
                        )}
                    </div>
                    
                    <div className="p-4 space-y-3">
                        <div className="flex items-start justify-between group">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-gray-100 rounded-lg text-gray-500"><Mail size={16} /></div>
                                <div>
                                    <div className="text-xs text-gray-500">Email</div>
                                    <div className={`text-sm font-medium ${lead.contact_info.email ? 'text-gray-900' : 'text-gray-400 italic'}`}>
                                        {lead.contact_info.email || 'Not available'}
                                    </div>
                                </div>
                            </div>
                            {lead.contact_info.email && (
                                lead.contact_info.email_verified 
                                ? <CheckCircle2 size={16} className="text-emerald-500 mt-2" /> 
                                : <AlertCircle size={16} className="text-amber-500 mt-2" />
                            )}
                        </div>

                        <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-gray-100 rounded-lg text-gray-500"><Phone size={16} /></div>
                                <div>
                                    <div className="text-xs text-gray-500">Phone</div>
                                    <div className={`text-sm font-medium ${lead.contact_info.phone ? 'text-gray-900' : 'text-gray-400 italic'}`}>
                                        {lead.contact_info.phone_formatted || lead.contact_info.phone || 'Not available'}
                                    </div>
                                </div>
                            </div>
                            {lead.contact_info.phone && (
                                lead.contact_info.phone_verified 
                                ? <CheckCircle2 size={16} className="text-emerald-500 mt-2" /> 
                                : <AlertCircle size={16} className="text-amber-500 mt-2" />
                            )}
                        </div>

                         <div className="flex items-center gap-3">
                                <div className="p-2 bg-gray-100 rounded-lg text-gray-500"><Globe size={16} /></div>
                                <div>
                                    <div className="text-xs text-gray-500">Website</div>
                                    {lead.contact_info.website ? (
                                        <a href={lead.contact_info.website} target="_blank" rel="noreferrer" className="text-sm font-medium text-navy-800 hover:underline flex items-center gap-1">
                                            {lead.contact_info.website.replace('https://', '')}
                                            <ExternalLink size={10} />
                                        </a>
                                    ) : (
                                        <div className="text-sm italic text-gray-400">Not available</div>
                                    )}
                                </div>
                        </div>
                    </div>
                </div>
            </section>

             {/* Description */}
             <section>
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-3">Project Scope</h3>
                <p className="text-sm text-gray-700 leading-relaxed bg-surface-variant p-4 rounded-lg border border-gray-100">
                    {lead.description}
                </p>
            </section>

            {/* News */}
            {lead.news_feed.length > 0 && (
                <section>
                    <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-3">Recent News</h3>
                    <div className="space-y-3">
                        {lead.news_feed.map((news, idx) => (
                            <a key={idx} href={news.url} className="block group p-3 rounded-lg border border-gray-200 hover:border-navy-300 hover:bg-navy-50 transition-all">
                                <div className="text-sm font-semibold text-gray-900 group-hover:text-navy-800 mb-1">{news.headline}</div>
                                <div className="flex items-center justify-between text-xs text-gray-500">
                                    <span>{news.source}</span>
                                    <span>{new Date(news.published_at).toLocaleDateString()}</span>
                                </div>
                            </a>
                        ))}
                    </div>
                </section>
            )}

            {/* Tags */}
            <section>
                <div className="flex flex-wrap gap-2">
                    {lead.tags.map(tag => (
                        <span key={tag} className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-600 text-xs font-medium">
                            {tag}
                        </span>
                    ))}
                </div>
            </section>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-gray-200 bg-gray-50 shrink-0 flex gap-3">
            <button 
                onClick={() => onExport(lead)}
                className="flex-1 bg-white border border-gray-300 text-gray-700 h-12 rounded-lg font-medium hover:bg-gray-50 flex items-center justify-center gap-2 transition-colors"
            >
                <Download size={18} />
                Export CSV
            </button>
            <button 
                onClick={() => onToggleSave(lead)}
                className={`
                    flex-1 h-12 rounded-lg font-medium flex items-center justify-center gap-2 shadow-lg transition-all active:scale-[0.98]
                    ${isSaved 
                        ? 'bg-white border border-navy-800 text-navy-800 shadow-none' 
                        : 'bg-navy-800 text-white hover:bg-navy-900 shadow-navy-800/20'}
                `}
            >
                <Bookmark size={18} fill={isSaved ? "currentColor" : "none"} />
                {isSaved ? 'Saved' : 'Save Lead'}
            </button>
        </div>
      </div>
    </>
  );
};

export default SideSheet;
