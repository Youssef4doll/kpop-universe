import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, HelpCircle, Loader2 } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { client } from '../lib/sanity'; // Added Sanity client

export const TermsPage: React.FC = () => {
    // State to hold our fetched data
    const [sections, setSections] = useState<any[]>([]);
    const [faqs, setFaqs] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchTermsData = async () => {
            try {
                // Fetch the single terms document
                const data = await client.fetch(`*[_type == "termsPage"][0]`);
                if (data) {
                    setSections(data.sections || []);
                    setFaqs(data.faqs || []);
                }
            } catch (error) {
                console.error("Failed to fetch Terms & FAQs:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchTermsData();
    }, []);

    // Show a loading state while fetching from Sanity
    if (isLoading) {
        return (
            <div className="bg-white min-h-screen pt-32 pb-12 flex flex-col items-center justify-center">
                <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
                <p className="text-gray-400 font-bold uppercase tracking-widest">Loading Documents...</p>
            </div>
        );
    }

    return (
        <div className="bg-white min-h-screen pt-24 pb-12">
            <SEOHead title="Terms & FAQs | K-Pop Universe" />
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
                
                {/* Header */}
                <motion.div initial={{opacity: 0, y:20}} animate={{opacity: 1, y:0}} className="text-center mb-16">
                    <FileText className="mx-auto text-blue-500 mb-4" size={48} strokeWidth={1.5} />
                    <h1 className="font-display text-5xl md:text-7xl font-extrabold uppercase tracking-tight">Terms & Conditions</h1>
                    <p className="mt-4 text-lg text-text-dark/70">Please read carefully before purchasing a ticket.</p>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
                    
                    {/* Left Column: Table of Contents */}
                    <aside className="lg:col-span-1 lg:sticky top-28 h-fit hidden lg:block">
                        <h3 className="font-bold uppercase tracking-widest text-sm mb-4">On This Page</h3>
                        <ul className="space-y-3">
                            {sections.map((section, index) => (
                                <li key={index}>
                                    <a href={`#${section.id}`} className="font-medium text-gray-500 hover:text-pink-500 transition-colors">
                                        {section.title}
                                    </a>
                                </li>
                            ))}
                            {faqs.length > 0 && (
                                <li>
                                    <a href="#faqs" className="font-medium text-gray-500 hover:text-pink-500 transition-colors">FAQs</a>
                                </li>
                            )}
                        </ul>
                    </aside>

                    {/* Right Column: Main Content */}
                    <main className="lg:col-span-3 prose prose-lg max-w-none prose-h2:font-display prose-h2:uppercase prose-h2:tracking-tight prose-h2:text-pink-600 prose-h2:mb-4 prose-h3:font-bold prose-a:text-pink-500">
                        
                        {/* Dynamic Sections */}
                        {sections.length > 0 ? sections.map((section, index) => (
                            <section key={index} id={section.id} className="mb-12 scroll-mt-24">
                                <h2>{section.title}</h2>
                                <p className="whitespace-pre-wrap leading-relaxed">{section.content}</p>
                            </section>
                        )) : (
                            <p className="text-gray-400">No terms have been published yet.</p>
                        )}

                        {/* Dynamic FAQs */}
                        {faqs.length > 0 && (
                            <section id="faqs" className="pt-8 border-t scroll-mt-24">
                                <h2 className="flex items-center gap-2"><HelpCircle size={32}/> Frequently Asked Questions</h2>
                                <div className="space-y-8 mt-8">
                                    {faqs.map((faq, i) => (
                                        <div key={i}>
                                            <h3 className="font-bold text-text-dark">{faq.question}</h3>
                                            <p className="mt-2 text-text-dark/80 leading-relaxed whitespace-pre-wrap">{faq.answer}</p>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                    </main>
                </div>
            </div>
        </div>
    );
};