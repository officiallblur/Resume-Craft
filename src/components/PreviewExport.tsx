import React, { useState, useRef } from 'react';
import { Mail, Share2, Palette, Layout as LayoutIcon, FileText, Download, Printer, Settings2, X, ZoomIn, ZoomOut } from 'lucide-react';
import { ResumeData } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';
import { saveAs } from 'file-saver';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

interface PreviewExportProps {
  data: ResumeData;
}

export default function PreviewExport({ data }: PreviewExportProps) {
  const [selectedTemplate, setSelectedTemplate] = useState('modernist');
  const [selectedColor, setSelectedColor] = useState('primary');
  const [isPrintPreview, setIsPrintPreview] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const EXPORT_ID = 'resume-capture-area';
  const [printSettings, setPrintSettings] = useState({
    fontSize: 12,
    margins: 40,
    lineHeight: 1.5,
    showIcons: true,
  });
  const printRef = useRef<HTMLDivElement>(null);

  const colors = [
    { name: 'primary', class: 'bg-primary' },
    { name: 'slate', class: 'bg-slate-900' },
    { name: 'tertiary', class: 'bg-tertiary' },
    { name: 'blue', class: 'bg-blue-900' },
    { name: 'emerald', class: 'bg-emerald-900' },
    { name: 'burgundy', class: 'bg-rose-900' },
    { name: 'midnight', class: 'bg-[#0a0a0a]' },
    { name: 'charcoal', class: 'bg-[#333333]' },
    { name: 'forest', class: 'bg-[#064e3b]' },
    { name: 'plum', class: 'bg-[#4c1d95]' },
    { name: 'rust', class: 'bg-[#7c2d12]' },
    { name: 'ocean', class: 'bg-[#0c4a6e]' },
    { name: 'graphite', class: 'bg-[#1f2937]' },
    { name: 'sand', class: 'bg-[#78350f]' },
  ];

  const templates = [
    { id: 'modernist', name: 'Modernist', category: 'Executive', design: 'executive', image: 'https://picsum.photos/seed/modernist/300/400' },
    { id: 'traditional', name: 'Traditional', category: 'Corporate', design: 'traditional', image: 'https://picsum.photos/seed/traditional/300/400' },
    { id: 'minimalist', name: 'Minimalist', category: 'Clean', design: 'minimalist', image: 'https://picsum.photos/seed/minimalist/300/400' },
    { id: 'bold', name: 'Bold', category: 'Impact', design: 'bold', image: 'https://picsum.photos/seed/bold/300/400' },
    { id: 'executive', name: 'Executive', category: 'C-Suite', design: 'executive', image: 'https://picsum.photos/seed/executive/300/400' },
    { id: 'tech-lead', name: 'Tech Lead', category: 'Technology', design: 'tech', image: 'https://picsum.photos/seed/tech/300/400' },
    { id: 'creative', name: 'Creative Director', category: 'Creative', design: 'creative', image: 'https://picsum.photos/seed/creative/300/400' },
    { id: 'healthcare', name: 'Healthcare Pro', category: 'Medical', design: 'healthcare', image: 'https://picsum.photos/seed/medical/300/400' },
    { id: 'finance', name: 'Financial Analyst', category: 'Finance', design: 'finance', image: 'https://picsum.photos/seed/finance/300/400' },
    { id: 'legal', name: 'Legal Counsel', category: 'Legal', design: 'legal', image: 'https://picsum.photos/seed/legal/300/400' },
    { id: 'marketing', name: 'Marketing Strategist', category: 'Marketing', design: 'marketing', image: 'https://picsum.photos/seed/marketing/300/400' },
    { id: 'project-mg', name: 'Project Manager', category: 'Operations', design: 'project', image: 'https://picsum.photos/seed/project/300/400' },
    { id: 'sales', name: 'Sales Director', category: 'Sales', design: 'sales', image: 'https://picsum.photos/seed/sales/300/400' },
    { id: 'hr', name: 'HR Business Partner', category: 'HR', design: 'hr', image: 'https://picsum.photos/seed/hr/300/400' },
    { id: 'data-science', name: 'Data Scientist', category: 'Analytics', design: 'data', image: 'https://picsum.photos/seed/data/300/400' },
    { id: 'product', name: 'Product Manager', category: 'Product', design: 'product', image: 'https://picsum.photos/seed/product/300/400' },
    { id: 'engineering', name: 'Engineering Manager', category: 'Engineering', design: 'engineering', image: 'https://picsum.photos/seed/engineering/300/400' },
    { id: 'operations', name: 'Operations Director', category: 'Ops', design: 'operations', image: 'https://picsum.photos/seed/ops/300/400' },
    { id: 'supply-chain', name: 'Supply Chain Lead', category: 'Logistics', design: 'supply', image: 'https://picsum.photos/seed/logistics/300/400' },
    { id: 'customer-success', name: 'Customer Success', category: 'CS', design: 'customer', image: 'https://picsum.photos/seed/cs/300/400' },
    { id: 'academic', name: 'Academic Researcher', category: 'Education', design: 'academic', image: 'https://picsum.photos/seed/education/300/400' },
    { id: 'non-profit', name: 'Non-Profit Leader', category: 'NGO', design: 'ngo', image: 'https://picsum.photos/seed/ngo/300/400' },
  ];

  const exportToText = () => {
    let text = `${data.personalInfo.fullName.toUpperCase()}\n`;
    text += `${data.personalInfo.email} | ${data.personalInfo.phone} | ${data.personalInfo.location}\n`;
    if (data.personalInfo.portfolioUrl) text += `Portfolio: ${data.personalInfo.portfolioUrl}\n`;
    text += `\n`;

    text += `PROFESSIONAL SUMMARY\n`;
    text += `${data.professionalSummary}\n\n`;

    text += `EXPERIENCE\n`;
    data.workExperience.forEach(exp => {
      text += `${exp.company} | ${exp.jobTitle}\n`;
      text += `${exp.startDate} - ${exp.endDate}\n`;
      text += `${exp.accomplishments}\n\n`;
    });

    text += `EDUCATION\n`;
    data.education.forEach(edu => {
      text += `${edu.institution} | ${edu.degree}\n\n`;
    });

    text += `SKILLS\n`;
    text += data.skills.map(s => s.name).join(', ') + '\n';

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    saveAs(blob, `${data.personalInfo.fullName.replace(/\s+/g, '_')}_Resume.txt`);
  };

  const exportToDocx = async () => {
    const doc = new Document({
      sections: [{
        properties: {},
        children: [
          new Paragraph({
            text: data.personalInfo.fullName,
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun(`${data.personalInfo.email} | ${data.personalInfo.phone} | ${data.personalInfo.location}`),
              ...(data.personalInfo.portfolioUrl ? [
                new TextRun({ text: ` | ${data.personalInfo.portfolioUrl}`, break: 0 })
              ] : []),
            ],
          }),
          new Paragraph({ text: "", spacing: { after: 200 } }),

          new Paragraph({
            text: "PROFESSIONAL SUMMARY",
            heading: HeadingLevel.HEADING_2,
            border: { bottom: { color: "auto", space: 1, style: "single", size: 6 } },
          }),
          new Paragraph({
            text: data.professionalSummary,
            spacing: { before: 100, after: 200 },
          }),

          new Paragraph({
            text: "EXPERIENCE",
            heading: HeadingLevel.HEADING_2,
            border: { bottom: { color: "auto", space: 1, style: "single", size: 6 } },
          }),
          ...data.workExperience.flatMap(exp => [
            new Paragraph({
              children: [
                new TextRun({ text: exp.company, bold: true }),
                new TextRun({ text: ` | ${exp.jobTitle}`, italics: true }),
              ],
              spacing: { before: 100 },
            }),
            new Paragraph({
              text: `${exp.startDate} - ${exp.endDate}`,
              spacing: { after: 50 },
            }),
            new Paragraph({
              text: exp.accomplishments,
              spacing: { after: 150 },
            }),
          ]),

          new Paragraph({
            text: "EDUCATION",
            heading: HeadingLevel.HEADING_2,
            border: { bottom: { color: "auto", space: 1, style: "single", size: 6 } },
          }),
          ...data.education.flatMap(edu => [
            new Paragraph({
              children: [
                new TextRun({ text: edu.institution, bold: true }),
                new TextRun({ text: ` | ${edu.degree}` }),
              ],
              spacing: { before: 100, after: 100 },
            }),
          ]),

          new Paragraph({
            text: "SKILLS",
            heading: HeadingLevel.HEADING_2,
            border: { bottom: { color: "auto", space: 1, style: "single", size: 6 } },
          }),
          new Paragraph({
            text: data.skills.map(s => s.name).join(', '),
            spacing: { before: 100 },
          }),
        ],
      }],
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, `${data.personalInfo.fullName.replace(/\s+/g, '_')}_Resume.docx`);
  };

  const handlePrint = () => {
    window.print();
  };

  const exportToPDF = async () => {
    const sourceElement = document.getElementById(EXPORT_ID);
    if (!sourceElement) {
      console.error('Export source element not found');
      alert('Error: Export target not ready. Please try again.');
      return;
    }

    setIsExporting(true);
    try {
      await document.fonts.ready;
      
      // Create a dedicated, visible but off-screen clone for capture
      // This is the most robust way to avoid "element not found in cloned iframe" errors
      const clone = sourceElement.cloneNode(true) as HTMLElement;
      
      // Style the clone for absolute capture stability
      clone.style.position = 'fixed';
      clone.style.left = '0';
      clone.style.top = '0';
      clone.style.width = '210mm';
      clone.style.padding = `${printSettings.margins}px`; // Re-apply margins to be safe
      clone.style.backgroundColor = 'white';
      clone.style.zIndex = '-9999';
      clone.style.opacity = '1';
      clone.style.visibility = 'visible';
      clone.style.display = 'block';
      clone.style.boxShadow = 'none';
      clone.id = 'capture-clone-element';
      
      document.body.appendChild(clone);

      // Give it a tiny bit of time to settle in its new home
      await new Promise(r => setTimeout(r, 50));

      const canvas = await html2canvas(clone, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        logging: true,
        backgroundColor: '#ffffff',
        width: clone.offsetWidth,
        height: clone.offsetHeight,
      });

      // Cleanup the clone immediately
      document.body.removeChild(clone);

      const imgData = canvas.toDataURL('image/png');

      // Check if canvas is empty
      if (!imgData || imgData === 'data:,' || imgData.length < 100) {
        throw new Error('Canvas capture resulted in empty or invalid image data.');
      }

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true,
      });

      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
      
      const pdfBlob = pdf.output('blob');
      saveAs(pdfBlob, `${data.personalInfo.fullName.replace(/\s+/g, '_')}_Resume.pdf`);

    } catch (error) {
      console.error('PDF generation failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      alert(`PDF generation failed: ${errorMessage}\n\nPlease try "Print Preview" and use your browser's Print to PDF feature as an alternative.`);
    } finally {
      setIsExporting(false);
    }
  };

  const ResumeSheet = ({ id = "printable-resume" }: { id?: string }) => {
    const colorClass = colors.find(c => c.name === selectedColor)?.class || 'bg-primary';
    const colorHex = selectedColor === 'primary' ? '#003358' :
      selectedColor === 'slate' ? '#0f172a' :
        selectedColor === 'tertiary' ? '#00668b' :
          selectedColor === 'blue' ? '#1e3a8a' :
            selectedColor === 'emerald' ? '#064e3b' :
              selectedColor === 'burgundy' ? '#881337' :
                selectedColor === 'midnight' ? '#0a0a0a' :
                  selectedColor === 'forest' ? '#064e3b' :
                    selectedColor === 'plum' ? '#4c1d95' :
                      selectedColor === 'rust' ? '#7c2d12' :
                        selectedColor === 'ocean' ? '#0c4a6e' :
                          selectedColor === 'graphite' ? '#1f2937' :
                            selectedColor === 'sand' ? '#78350f' : '#333333';

    const currentTemplate = templates.find(t => t.id === selectedTemplate) || templates[0];
    const design = currentTemplate.design;

    const renderHeader = () => {
      switch (design) {
        case 'traditional':
        case 'legal':
          return (
            <div className="text-center mb-10 border-b-4 border-double pb-8" style={{ borderColor: colorHex }}>
              <h2 className="text-[3.5em] font-serif font-bold text-on-surface tracking-tight mb-2">
                {data.personalInfo.fullName}
              </h2>
              <div className="flex justify-center items-center gap-4 text-[0.9em] text-on-surface-variant font-medium font-serif italic">
                <span>{data.personalInfo.email}</span>
                <span className="w-1 h-1 rounded-full bg-outline-variant" />
                <span>{data.personalInfo.phone}</span>
                <span className="w-1 h-1 rounded-full bg-outline-variant" />
                <span>{data.personalInfo.location}</span>
              </div>
            </div>
          );
        case 'bold':
        case 'creative':
          return (
            <div
              className={cn("mb-10 p-12 text-white flex flex-col justify-end min-h-[250px] relative z-10", colorClass)}
              style={{
                marginLeft: `-${printSettings.margins}px`,
                marginRight: `-${printSettings.margins}px`,
                marginTop: `-${printSettings.margins}px`,
                paddingLeft: `${printSettings.margins}px`,
                paddingRight: `${printSettings.margins}px`,
              }}
            >
              <h2 className="text-[4.5em] font-extrabold tracking-tighter uppercase leading-[0.9] mb-6 relative z-10">
                {data.personalInfo.fullName.split(' ').map((n, i) => (
                  <span key={i} className="block">{n}</span>
                ))}
              </h2>
              <div className="flex gap-6 text-[0.9em] font-bold uppercase tracking-[0.2em] opacity-90 relative z-10">
                <span>{data.personalInfo.email}</span>
                <span>{data.personalInfo.phone}</span>
              </div>
            </div>
          );
        case 'tech':
        case 'data':
        case 'engineering':
          return (
            <div className="mb-10 border-l-8 pl-8 py-4 relative z-10" style={{ borderColor: colorHex }}>
              <h2 className="text-[3em] font-mono font-bold tracking-tighter text-on-surface mb-2 relative z-10">
                {'>'} {data.personalInfo.fullName.toUpperCase()}
              </h2>
              <div className="font-mono text-[0.9em] text-on-surface-variant flex flex-wrap gap-x-6 relative z-10">
                <span>[EMAIL]: {data.personalInfo.email}</span>
                <span>[PHONE]: {data.personalInfo.phone}</span>
                <span>[LOC]: {data.personalInfo.location}</span>
              </div>
            </div>
          );
        case 'marketing':
        case 'sales':
          return (
            <div className="mb-12 flex justify-between items-start">
              <div>
                <h2 className="text-[3.5em] font-black tracking-tighter text-on-surface leading-none mb-2">
                  {data.personalInfo.fullName}
                </h2>
                <p className="text-[1.2em] font-bold tracking-[0.3em] uppercase" style={{ color: colorHex }}>
                  {data.workExperience[0]?.jobTitle || 'Executive'}
                </p>
              </div>
              <div className="text-right text-[0.85em] font-medium text-on-surface-variant space-y-1">
                <p>{data.personalInfo.email}</p>
                <p>{data.personalInfo.phone}</p>
                <p>{data.personalInfo.location}</p>
              </div>
            </div>
          );
        case 'product':
          return (
            <div className="mb-10 flex flex-col items-center">
              <div className="w-20 h-1 mb-6" style={{ backgroundColor: colorHex }} />
              <h2 className="text-[3.2em] font-black tracking-tighter text-on-surface leading-none mb-2 text-center">
                {data.personalInfo.fullName}
              </h2>
              <div className="flex gap-4 text-[0.9em] font-bold text-on-surface-variant uppercase tracking-[0.2em]">
                <span>{data.personalInfo.location}</span>
                <span className="opacity-30">|</span>
                <span>{data.personalInfo.email}</span>
              </div>
            </div>
          );
        case 'customer':
          return (
            <div className="mb-10 flex justify-between items-center p-8 rounded-2xl border-2 border-dashed" style={{ borderColor: colorHex + '40' }}>
              <div>
                <h2 className="text-[2.5em] font-bold text-on-surface leading-tight">
                  {data.personalInfo.fullName}
                </h2>
                <p className="text-[1.1em] font-medium opacity-60">{data.workExperience[0]?.jobTitle}</p>
              </div>
              <div className="text-right space-y-1 text-[0.9em]">
                <p className="font-bold" style={{ color: colorHex }}>{data.personalInfo.email}</p>
                <p className="font-medium">{data.personalInfo.phone}</p>
              </div>
            </div>
          );
        default: // executive, finance, hr, project, healthcare
          return (
            <div className="mb-10 border-b-2 pb-8 flex justify-between items-end" style={{ borderColor: colorHex }}>
              <div>
                <h2 className="text-[2.8em] font-extrabold tracking-tight uppercase font-headline mb-1 leading-tight" style={{ color: colorHex }}>
                  {data.personalInfo.fullName}
                </h2>
                <p className="text-on-surface-variant font-medium tracking-[0.2em] uppercase text-[1.1em]">
                  {data.workExperience[0]?.jobTitle || 'Executive'}
                </p>
              </div>
              <div className="text-right text-[0.9em] font-medium text-on-surface-variant">
                <p>{data.personalInfo.email}</p>
                <p>{data.personalInfo.phone}</p>
                <p>{data.personalInfo.location}</p>
              </div>
            </div>
          );
      }
    };

    const renderContent = () => {
      // Design-specific content layouts
      if (design === 'traditional' || design === 'legal' || design === 'minimalist' || design === 'academic' || design === 'ngo') {
        return (
          <div className="space-y-10">
            <section>
              <h4 className="text-[1.1em] font-bold uppercase tracking-widest mb-4 border-b-2 pb-2" style={{ color: colorHex, borderColor: colorHex }}>Professional Summary</h4>
              <p className="text-on-surface leading-relaxed text-[1.05em]">
                {data.professionalSummary}
              </p>
            </section>

            <section>
              <h4 className="text-[1.1em] font-bold uppercase tracking-widest mb-6 border-b-2 pb-2" style={{ color: colorHex, borderColor: colorHex }}>Professional Experience</h4>
              <div className="space-y-8">
                {data.workExperience.map((exp) => (
                  <div key={exp.id}>
                    <div className="flex justify-between items-baseline mb-2">
                      <h5 className="font-bold text-[1.2em]">{exp.company}</h5>
                      <span className="text-[0.95em] font-medium text-on-surface-variant italic">
                        {exp.startDate} — {exp.endDate}
                      </span>
                    </div>
                    <p className="text-[1.1em] font-semibold text-on-surface mb-3">{exp.jobTitle}</p>
                    <ul className="space-y-2 ml-4">
                      {exp.accomplishments.split('. ').filter(Boolean).map((bullet, i) => (
                        <li key={i} className="text-on-surface leading-relaxed text-[1em] list-disc pl-2">
                          {bullet.trim()}{bullet.endsWith('.') ? '' : '.'}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <div className="grid grid-cols-2 gap-12">
              <section>
                <h4 className="text-[1.1em] font-bold uppercase tracking-widest mb-4 border-b-2 pb-2" style={{ color: colorHex, borderColor: colorHex }}>Education</h4>
                <div className="space-y-4">
                  {data.education.map((edu) => (
                    <div key={edu.id}>
                      <p className="text-[1.1em] font-bold">{edu.degree}</p>
                      <p className="text-[1em] text-on-surface-variant">{edu.institution}</p>
                    </div>
                  ))}
                </div>
              </section>
              <section>
                <h4 className="text-[1.1em] font-bold uppercase tracking-widest mb-4 border-b-2 pb-2" style={{ color: colorHex, borderColor: colorHex }}>Core Competencies</h4>
                <div className="flex flex-wrap gap-2">
                  {data.skills.map((skill) => (
                    <span key={skill.id} className="text-[0.9em] font-medium border px-3 py-1 rounded-full" style={{ borderColor: colorHex + '40' }}>
                      {skill.name}
                    </span>
                  ))}
                </div>
              </section>
            </div>
          </div>
        );
      }

      if (design === 'tech' || design === 'data' || design === 'engineering') {
        return (
          <div className="grid grid-cols-4 gap-12 font-mono">
            <div className="col-span-1 space-y-8 border-r border-surface-container-high pr-8">
              <section>
                <h4 className="text-[0.9em] font-bold text-on-surface-variant mb-4 uppercase tracking-widest">{'//'} CONTACT</h4>
                <div className="space-y-2 text-[0.85em]">
                  <p>{data.personalInfo.email}</p>
                  <p>{data.personalInfo.phone}</p>
                  <p>{data.personalInfo.location}</p>
                </div>
              </section>
              <section>
                <h4 className="text-[0.9em] font-bold text-on-surface-variant mb-4 uppercase tracking-widest">{'//'} STACK</h4>
                <div className="flex flex-wrap gap-2">
                  {data.skills.map((skill) => (
                    <span key={skill.id} className="px-2 py-0.5 border border-surface-container-high text-[0.8em]">
                      {skill.name}
                    </span>
                  ))}
                </div>
              </section>
            </div>
            <div className="col-span-3 space-y-10">
              <section>
                <h4 className="text-[1em] font-bold mb-4 uppercase tracking-widest" style={{ color: colorHex }}>{'//'} SUMMARY</h4>
                <p className="text-[0.95em] leading-relaxed opacity-80">{data.professionalSummary}</p>
              </section>
              <section>
                <h4 className="text-[1em] font-bold mb-6 uppercase tracking-widest" style={{ color: colorHex }}>{'//'} EXPERIENCE</h4>
                <div className="space-y-8">
                  {data.workExperience.map((exp) => (
                    <div key={exp.id} className="relative pl-6 border-l border-surface-container-high">
                      <div className="absolute -left-[5px] top-1.5 w-2 h-2 rounded-full" style={{ backgroundColor: colorHex }} />
                      <div className="flex justify-between items-baseline mb-1">
                        <h5 className="font-bold text-[1.1em]">{exp.jobTitle}</h5>
                        <span className="text-[0.8em] opacity-60">{exp.startDate} - {exp.endDate}</span>
                      </div>
                      <p className="text-[0.9em] font-bold opacity-80 mb-3">{exp.company}</p>
                      <ul className="space-y-1.5">
                        {exp.accomplishments.split('. ').filter(Boolean).map((bullet, i) => (
                          <li key={i} className="text-[0.85em] leading-relaxed opacity-70">
                            {'>'} {bullet.trim()}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        );
      }

      if (design === 'creative') {
        return (
          <div className="space-y-12">
            <section className="grid grid-cols-3 gap-8 items-start">
              <h4 className="text-[1.5em] font-black uppercase italic leading-none" style={{ color: colorHex }}>About Me</h4>
              <div className="col-span-2">
                <p className="text-[1.2em] leading-relaxed font-medium">{data.professionalSummary}</p>
              </div>
            </section>
            <section className="grid grid-cols-3 gap-8 items-start">
              <h4 className="text-[1.5em] font-black uppercase italic leading-none" style={{ color: colorHex }}>Experience</h4>
              <div className="col-span-2 space-y-10">
                {data.workExperience.map((exp) => (
                  <div key={exp.id}>
                    <h5 className="text-[1.8em] font-black tracking-tighter mb-1">{exp.jobTitle}</h5>
                    <div className="flex justify-between items-center mb-4 text-[0.9em] font-bold uppercase tracking-widest opacity-60">
                      <span>{exp.company}</span>
                      <span>{exp.startDate} — {exp.endDate}</span>
                    </div>
                    <ul className="space-y-3">
                      {exp.accomplishments.split('. ').filter(Boolean).map((bullet, i) => (
                        <li key={i} className="text-[1.05em] leading-relaxed border-l-4 pl-4" style={{ borderColor: colorHex + '40' }}>
                          {bullet.trim()}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
            <div className="grid grid-cols-2 gap-12 pt-8 border-t-2" style={{ borderColor: colorHex + '20' }}>
              <section>
                <h4 className="text-[1.2em] font-black uppercase mb-4">Skills</h4>
                <div className="flex flex-wrap gap-x-6 gap-y-2">
                  {data.skills.map((skill) => (
                    <span key={skill.id} className="text-[1.1em] font-bold underline decoration-2 underline-offset-4" style={{ textDecorationColor: colorHex }}>
                      {skill.name}
                    </span>
                  ))}
                </div>
              </section>
              <section>
                <h4 className="text-[1.2em] font-black uppercase mb-4">Education</h4>
                {data.education.map((edu) => (
                  <div key={edu.id} className="mb-4">
                    <p className="text-[1.1em] font-bold">{edu.degree}</p>
                    <p className="text-[0.9em] font-medium opacity-60">{edu.institution}</p>
                  </div>
                ))}
              </section>
            </div>
          </div>
        );
      }

      if (design === 'marketing' || design === 'sales') {
        return (
          <div className="space-y-12">
            <section className="bg-surface-container-low p-8 rounded-2xl">
              <h4 className="text-[1.2em] font-black uppercase tracking-widest mb-4" style={{ color: colorHex }}>Strategic Summary</h4>
              <p className="text-[1.1em] leading-relaxed font-medium">{data.professionalSummary}</p>
            </section>
            <div className="grid grid-cols-3 gap-12">
              <div className="col-span-2 space-y-10">
                <h4 className="text-[1.2em] font-black uppercase tracking-widest border-b-4 pb-2" style={{ borderColor: colorHex }}>Key Achievements</h4>
                {data.workExperience.map((exp) => (
                  <div key={exp.id} className="relative">
                    <div className="flex justify-between items-baseline mb-2">
                      <h5 className="font-black text-[1.3em] uppercase tracking-tighter">{exp.jobTitle}</h5>
                      <span className="text-[0.9em] font-bold opacity-50">{exp.startDate} - {exp.endDate}</span>
                    </div>
                    <p className="text-[1.1em] font-bold mb-4" style={{ color: colorHex }}>{exp.company}</p>
                    <ul className="space-y-3">
                      {exp.accomplishments.split('. ').filter(Boolean).map((bullet, i) => (
                        <li key={i} className="text-[1em] leading-relaxed flex gap-3">
                          <span className="shrink-0 w-1.5 h-1.5 rounded-full mt-2" style={{ backgroundColor: colorHex }} />
                          {bullet.trim()}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="space-y-10">
                <section>
                  <h4 className="text-[1.1em] font-black uppercase tracking-widest mb-6" style={{ color: colorHex }}>Expertise</h4>
                  <div className="space-y-3">
                    {data.skills.map((skill) => (
                      <div key={skill.id} className="flex items-center gap-3">
                        <div className="h-1 flex-1 bg-surface-container-high rounded-full overflow-hidden">
                          <div className="h-full bg-primary" style={{ width: '85%', backgroundColor: colorHex }} />
                        </div>
                        <span className="text-[0.8em] font-black uppercase shrink-0">{skill.name}</span>
                      </div>
                    ))}
                  </div>
                </section>
                <section>
                  <h4 className="text-[1.1em] font-black uppercase tracking-widest mb-4" style={{ color: colorHex }}>Education</h4>
                  {data.education.map((edu) => (
                    <div key={edu.id} className="mb-4">
                      <p className="text-[1em] font-black">{edu.degree}</p>
                      <p className="text-[0.85em] font-bold opacity-50">{edu.institution}</p>
                    </div>
                  ))}
                </section>
              </div>
            </div>
          </div>
        );
      }

      if (design === 'healthcare' || design === 'finance' || design === 'supply') {
        return (
          <div className="space-y-10">
            <section className="border-2 p-6 rounded-lg" style={{ borderColor: colorHex + '20' }}>
              <h4 className="text-[1.1em] font-bold uppercase mb-3" style={{ color: colorHex }}>Executive Overview</h4>
              <p className="text-[1.05em] leading-relaxed">{data.professionalSummary}</p>
            </section>
            <div className="grid grid-cols-12 gap-10">
              <div className="col-span-8 space-y-8">
                <h4 className="text-[1.1em] font-bold uppercase border-l-4 pl-4" style={{ borderColor: colorHex }}>Clinical & Professional Experience</h4>
                {data.workExperience.map((exp) => (
                  <div key={exp.id} className="bg-surface-container-lowest p-5 rounded-lg border border-surface-container-high shadow-sm">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h5 className="font-bold text-[1.1em]">{exp.jobTitle}</h5>
                        <p className="text-[0.95em] font-medium text-on-surface-variant">{exp.company}</p>
                      </div>
                      <span className="text-[0.85em] font-bold text-on-surface-variant bg-surface-container px-3 py-1 rounded-full">
                        {exp.startDate} - {exp.endDate}
                      </span>
                    </div>
                    <ul className="space-y-2 mt-4">
                      {exp.accomplishments.split('. ').filter(Boolean).map((bullet, i) => (
                        <li key={i} className="text-[0.95em] leading-relaxed flex gap-2">
                          <span className="text-primary font-bold">•</span>
                          {bullet.trim()}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="col-span-4 space-y-8">
                <section>
                  <h4 className="text-[1em] font-bold uppercase mb-4" style={{ color: colorHex }}>Certifications & Skills</h4>
                  <div className="grid grid-cols-1 gap-2">
                    {data.skills.map((skill) => (
                      <div key={skill.id} className="flex items-center gap-2 text-[0.9em] font-medium p-2 bg-surface-container rounded">
                        <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: colorHex }} />
                        {skill.name}
                      </div>
                    ))}
                  </div>
                </section>
                <section>
                  <h4 className="text-[1em] font-bold uppercase mb-4" style={{ color: colorHex }}>Academic Background</h4>
                  {data.education.map((edu) => (
                    <div key={edu.id} className="mb-4 text-[0.95em]">
                      <p className="font-bold">{edu.degree}</p>
                      <p className="text-on-surface-variant">{edu.institution}</p>
                    </div>
                  ))}
                </section>
              </div>
            </div>
          </div>
        );
      }

      if (design === 'project' || design === 'hr' || design === 'operations') {
        return (
          <div className="space-y-10 relative z-10">
            <section className="bg-surface-container-low p-6 border-l-4 relative z-10" style={{ borderColor: colorHex }}>
              <h4 className="text-[1.1em] font-bold uppercase mb-2 relative z-10">Executive Summary</h4>
              <p className="text-[1.05em] leading-relaxed opacity-80 relative z-10">{data.professionalSummary}</p>
            </section>
            <div className="space-y-8 relative z-10">
              <h4 className="text-[1.2em] font-bold uppercase tracking-tight flex items-center gap-4 relative z-10">
                <span className="relative z-10 bg-white pr-4">Professional History</span>
                <div className="h-px flex-1 bg-surface-container-high relative z-0" />
              </h4>
              {data.workExperience.map((exp) => (
                <div key={exp.id} className="grid grid-cols-4 gap-8 relative z-10">
                  <div className="col-span-1 relative z-10">
                    <p className="font-bold text-[1em] relative z-10" style={{ color: colorHex }}>{exp.startDate} - {exp.endDate}</p>
                    <p className="text-[0.85em] font-medium text-on-surface-variant uppercase tracking-wider relative z-10">{exp.company}</p>
                  </div>
                  <div className="col-span-3 relative z-10">
                    <h5 className="font-bold text-[1.2em] mb-3 relative z-10">{exp.jobTitle}</h5>
                    <ul className="grid grid-cols-1 gap-2 relative z-10">
                      {exp.accomplishments.split('. ').filter(Boolean).map((bullet, i) => (
                        <li key={i} className="text-[0.95em] leading-relaxed flex gap-3 relative z-10">
                          <span className="text-primary font-bold relative z-10">→</span>
                          {bullet.trim()}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-12 pt-8 border-t">
              <section>
                <h4 className="text-[1.1em] font-bold uppercase mb-4">Core Competencies</h4>
                <div className="grid grid-cols-2 gap-2">
                  {data.skills.map((skill) => (
                    <div key={skill.id} className="flex items-center gap-2 text-[0.9em]">
                      <div className="w-1 h-1 rounded-full bg-primary" />
                      {skill.name}
                    </div>
                  ))}
                </div>
              </section>
              <section>
                <h4 className="text-[1.1em] font-bold uppercase mb-4">Education</h4>
                {data.education.map((edu) => (
                  <div key={edu.id} className="mb-2">
                    <p className="font-bold">{edu.degree}</p>
                    <p className="text-[0.9em] text-on-surface-variant">{edu.institution}</p>
                  </div>
                ))}
              </section>
            </div>
          </div>
        );
      }

      if (design === 'product') {
        return (
          <div className="space-y-12 relative z-10">
            <section className="text-center max-w-2xl mx-auto relative z-10">
              <p className="text-[1.2em] leading-relaxed font-medium italic opacity-80 relative z-10">"{data.professionalSummary}"</p>
            </section>
            <div className="space-y-12 relative z-10">
              {data.workExperience.map((exp) => (
                <div key={exp.id} className="grid grid-cols-12 gap-8 relative z-10">
                  <div className="col-span-4 relative z-10">
                    <h5 className="text-[1.4em] font-black leading-tight mb-1 relative z-10">{exp.jobTitle}</h5>
                    <p className="text-[1em] font-bold opacity-50 mb-2 relative z-10">{exp.company}</p>
                    <p className="text-[0.85em] font-black uppercase tracking-widest relative z-10" style={{ color: colorHex }}>{exp.startDate} - {exp.endDate}</p>
                  </div>
                  <div className="col-span-8 border-l-2 pl-8 relative z-10" style={{ borderColor: colorHex + '20' }}>
                    <ul className="space-y-3 relative z-10">
                      {exp.accomplishments.split('. ').filter(Boolean).map((bullet, i) => (
                        <li key={i} className="text-[1em] leading-relaxed opacity-80 relative z-10">
                          {bullet.trim()}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-12 pt-12 border-t-4 relative z-10" style={{ borderColor: colorHex }}>
              <section className="relative z-10">
                <h4 className="text-[1.1em] font-black uppercase mb-6 tracking-widest relative z-10">Capabilities</h4>
                <div className="flex flex-wrap gap-2 relative z-10">
                  {data.skills.map((skill) => (
                    <span key={skill.id} className="px-3 py-1 bg-surface-container-high rounded text-[0.9em] font-bold relative z-10">
                      {skill.name}
                    </span>
                  ))}
                </div>
              </section>
              <section className="relative z-10">
                <h4 className="text-[1.1em] font-black uppercase mb-6 tracking-widest relative z-10">Education</h4>
                {data.education.map((edu) => (
                  <div key={edu.id} className="mb-4 relative z-10">
                    <p className="font-bold text-[1.1em] relative z-10">{edu.degree}</p>
                    <p className="text-[0.9em] opacity-60 relative z-10">{edu.institution}</p>
                  </div>
                ))}
              </section>
            </div>
          </div>
        );
      }

      if (design === 'customer') {
        return (
          <div className="grid grid-cols-3 gap-12 relative z-10">
            <div className="col-span-1 space-y-10 relative z-10">
              <section className="relative z-10">
                <h4 className="text-[0.9em] font-black uppercase tracking-[0.2em] mb-6 relative z-10" style={{ color: colorHex }}>Expertise</h4>
                <div className="space-y-4 relative z-10">
                  {data.skills.map((skill) => (
                    <div key={skill.id} className="relative z-10">
                      <p className="text-[0.9em] font-bold mb-1 relative z-10">{skill.name}</p>
                      <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden relative z-10">
                        <div className="h-full rounded-full relative z-10" style={{ width: '90%', backgroundColor: colorHex }} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
              <section className="relative z-10">
                <h4 className="text-[0.9em] font-black uppercase tracking-[0.2em] mb-4 relative z-10" style={{ color: colorHex }}>Education</h4>
                {data.education.map((edu) => (
                  <div key={edu.id} className="mb-4 relative z-10">
                    <p className="font-bold text-[0.95em] relative z-10">{edu.degree}</p>
                    <p className="text-[0.85em] opacity-60 relative z-10">{edu.institution}</p>
                  </div>
                ))}
              </section>
            </div>
            <div className="col-span-2 space-y-10 relative z-10">
              <section className="relative z-10">
                <h4 className="text-[1.1em] font-bold uppercase mb-4 flex items-center gap-3 relative z-10">
                  <span className="w-8 h-px bg-current opacity-20 relative z-10" />
                  Profile
                </h4>
                <p className="text-[1.05em] leading-relaxed opacity-80 relative z-10">{data.professionalSummary}</p>
              </section>
              <section className="relative z-10">
                <h4 className="text-[1.1em] font-bold uppercase mb-6 flex items-center gap-3 relative z-10">
                  <span className="w-8 h-px bg-current opacity-20 relative z-10" />
                  Experience
                </h4>
                <div className="space-y-8 relative z-10">
                  {data.workExperience.map((exp) => (
                    <div key={exp.id} className="relative z-10">
                      <div className="flex justify-between items-baseline mb-2 relative z-10">
                        <h5 className="font-bold text-[1.1em] relative z-10">{exp.jobTitle}</h5>
                        <span className="text-[0.85em] font-bold opacity-40 relative z-10">{exp.startDate} - {exp.endDate}</span>
                      </div>
                      <p className="text-[0.95em] font-bold mb-3 relative z-10" style={{ color: colorHex }}>{exp.company}</p>
                      <ul className="space-y-2 relative z-10">
                        {exp.accomplishments.split('. ').filter(Boolean).map((bullet, i) => (
                          <li key={i} className="text-[0.95em] leading-relaxed flex gap-3 relative z-10">
                            <span className="text-primary opacity-30 relative z-10">•</span>
                            {bullet.trim()}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        );
      }
      return (
        <div className="grid grid-cols-3 gap-12 relative z-10">
          <div className="col-span-2 space-y-8">
            <section>
              <h4 className="text-[1.1em] font-extrabold uppercase tracking-[0.2em] mb-4 font-headline" style={{ color: colorHex }}>Professional Summary</h4>
              <p className="text-on-surface leading-relaxed">
                {data.professionalSummary}
              </p>
            </section>

            <section>
              <h4 className="text-[1.1em] font-extrabold uppercase tracking-[0.2em] mb-4 font-headline" style={{ color: colorHex }}>Experience</h4>
              <div className="space-y-6">
                {data.workExperience.map((exp) => (
                  <div key={exp.id}>
                    <div className="flex justify-between items-start mb-1">
                      <h5 className="font-bold text-[1.1em]">{exp.company}</h5>
                      <span className="text-[0.9em] font-bold bg-surface-container-high px-2 py-0.5 rounded">
                        {exp.startDate} - {exp.endDate}
                      </span>
                    </div>
                    <p className="text-[1em] text-on-surface-variant italic mb-2">{exp.jobTitle}</p>
                    <ul className="space-y-2 ml-4">
                      {exp.accomplishments.split('. ').filter(Boolean).map((bullet, i) => (
                        <li key={i} className="text-on-surface leading-relaxed text-[0.95em] list-disc pl-1">
                          {bullet.trim()}{bullet.endsWith('.') ? '' : '.'}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="col-span-1 space-y-8 border-l border-surface-container-high pl-8">
            <section>
              <h4 className="text-[0.9em] font-bold text-on-surface-variant/60 uppercase tracking-widest mb-4">Contact</h4>
              <div className="space-y-2 text-[0.9em] text-on-surface">
                <p className="flex items-center gap-2">
                  {printSettings.showIcons && <Mail className="w-3 h-3" style={{ color: colorHex }} />}
                  {data.personalInfo.email}
                </p>
                <p className="flex items-center gap-2">
                  {printSettings.showIcons && <Share2 className="w-3 h-3" style={{ color: colorHex }} />}
                  {data.personalInfo.phone}
                </p>
                <p className="flex items-center gap-2">
                  {printSettings.showIcons && <LayoutIcon className="w-3 h-3" style={{ color: colorHex }} />}
                  {data.personalInfo.location}
                </p>
                {data.personalInfo.portfolioUrl && (
                  <p className="font-bold truncate mt-1" style={{ color: colorHex }}>
                    {data.personalInfo.portfolioUrl.replace(/^https?:\/\//, '')}
                  </p>
                )}
              </div>
            </section>

            <section>
              <h4 className="text-[1.1em] font-extrabold uppercase tracking-[0.2em] mb-4 font-headline" style={{ color: colorHex }}>Core Skills</h4>
              <div className="flex flex-wrap gap-2">
                {data.skills.map((skill) => (
                  <span key={skill.id} className="text-[0.8em] font-bold border px-2 py-0.5 rounded" style={{ borderColor: colorHex }}>
                    {skill.name.toUpperCase()}
                  </span>
                ))}
              </div>
            </section>

            <section>
              <h4 className="text-[1.1em] font-extrabold uppercase tracking-[0.2em] mb-4 font-headline" style={{ color: colorHex }}>Education</h4>
              <div className="space-y-4">
                {data.education.map((edu) => (
                  <div key={edu.id}>
                    <p className="text-[1em] font-bold">{edu.degree}</p>
                    <p className="text-[0.9em] text-on-surface-variant">{edu.institution}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      );
    };

    return (
      <div
        ref={id === EXPORT_ID ? printRef : null}
        id={id}
        style={{
          padding: `${printSettings.margins}px`,
          fontSize: `${printSettings.fontSize}px`,
          lineHeight: printSettings.lineHeight,
        }}
        className="bg-white shadow-2xl w-full max-w-[210mm] min-h-[297mm] h-fit origin-top print:shadow-none print:m-0 overflow-hidden"
      >
        <style dangerouslySetInnerHTML={{
          __html: `
          @media print {
            @page { margin: 0; size: auto; }
            body { background: white; }
            #printable-resume, #${EXPORT_ID} { 
              box-shadow: none !important; 
              width: 100% !important; 
              max-width: none !important;
              padding: ${printSettings.margins}px !important;
            }
            .no-print { display: none !important; }
          }
        `}} />

        {renderHeader()}
        {renderContent()}
      </div>
    );
  };

  const PrintSettingsPanel = () => (
    <div className="bg-surface-container-lowest p-6 rounded-xl shadow-xl border border-outline-variant space-y-6 w-80">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-bold text-primary flex items-center gap-2">
          <Settings2 className="w-4 h-4" />
          Print Settings
        </h3>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider block mb-2">
            Font Size ({printSettings.fontSize}px)
          </label>
          <input
            type="range" min="10" max="16" step="0.5"
            value={printSettings.fontSize}
            onChange={(e) => setPrintSettings(s => ({ ...s, fontSize: parseFloat(e.target.value) }))}
            className="w-full accent-primary"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider block mb-2">
            Margins ({printSettings.margins}px)
          </label>
          <input
            type="range" min="20" max="80" step="5"
            value={printSettings.margins}
            onChange={(e) => setPrintSettings(s => ({ ...s, margins: parseInt(e.target.value) }))}
            className="w-full accent-primary"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider block mb-2">
            Line Height ({printSettings.lineHeight})
          </label>
          <input
            type="range" min="1.2" max="2.0" step="0.1"
            value={printSettings.lineHeight}
            onChange={(e) => setPrintSettings(s => ({ ...s, lineHeight: parseFloat(e.target.value) }))}
            className="w-full accent-primary"
          />
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Show Icons</span>
          <button
            onClick={() => setPrintSettings(s => ({ ...s, showIcons: !s.showIcons }))}
            className={cn(
              "w-10 h-5 rounded-full transition-colors relative",
              printSettings.showIcons ? "bg-primary" : "bg-surface-container-high"
            )}
          >
            <div className={cn(
              "absolute top-1 w-3 h-3 rounded-full bg-white transition-all",
              printSettings.showIcons ? "left-6" : "left-1"
            )} />
          </button>
        </div>
      </div>

      <button
        onClick={handlePrint}
        className="w-full bg-primary text-on-primary font-bold py-3 rounded-lg flex items-center justify-center gap-2 shadow-lg hover:bg-primary/90 transition-colors"
      >
        <Printer className="w-5 h-5" />
        Print Resume
      </button>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-12"
    >
      {/* Editorial Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div className="max-w-2xl">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-primary mb-4">
            Final Review & Export
          </h1>
          <p className="text-lg text-on-surface-variant leading-relaxed">
            Ensure your professional narrative is perfectly presented. Curate your template and palette for maximum impact.
          </p>
        </div>
        <div className="flex flex-wrap gap-4">
          <button className="bg-secondary-container text-primary font-semibold px-6 py-3 rounded-md hover:bg-primary-fixed transition-colors flex items-center gap-2">
            <Mail className="w-5 h-5" />
            Send via Email
          </button>
          <button
            onClick={exportToText}
            className="bg-surface-container-high text-on-surface font-semibold px-6 py-3 rounded-md hover:bg-surface-container transition-colors flex items-center gap-2"
          >
            <FileText className="w-5 h-5" />
            Text
          </button>
          <button
            onClick={exportToDocx}
            className="bg-surface-container-high text-on-surface font-semibold px-6 py-3 rounded-md hover:bg-surface-container transition-colors flex items-center gap-2"
          >
            <Download className="w-5 h-5" />
            DOCX
          </button>
          <button
            onClick={() => setIsPrintPreview(true)}
            className="bg-surface-container-high text-on-surface font-semibold px-6 py-3 rounded-md hover:bg-surface-container transition-colors flex items-center gap-2"
          >
            <Printer className="w-5 h-5" />
            Print Preview
          </button>
          <button
            onClick={exportToPDF}
            disabled={isExporting}
            className="bg-primary text-on-primary font-semibold px-8 py-3 rounded-md shadow-lg flex items-center gap-2 disabled:opacity-50"
          >
            <Share2 className={cn("w-5 h-5", isExporting && "animate-spin")} />
            {isExporting ? 'Generating PDF...' : 'Export to PDF'}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isPrintPreview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 md:p-8 overflow-hidden"
          >
            <div className="absolute top-6 right-6 flex gap-4">
              <button
                onClick={() => setIsPrintPreview(false)}
                className="bg-white/10 hover:bg-white/20 text-white p-3 rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex flex-col lg:flex-row gap-8 w-full max-w-7xl h-full items-center lg:items-start justify-center">
              {/* Settings Panel */}
              <motion.div
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="hidden lg:block shrink-0"
              >
                <PrintSettingsPanel />
              </motion.div>

              {/* Resume Sheet */}
              <div className="flex-1 w-full overflow-auto flex justify-center py-8 custom-scrollbar">
                <ResumeSheet id="print-view" />
              </div>

              {/* Mobile Settings Panel (Floating) */}
              <div className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-sm">
                <PrintSettingsPanel />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hidden container for PDF generation - positioned but invisible */}
      <div 
        className="absolute top-0 left-0 overflow-visible no-print" 
        style={{ 
          opacity: 0.01, 
          pointerEvents: 'none', 
          zIndex: -1000,
          width: '210mm'
        }}
        aria-hidden="true"
      >
        <ResumeSheet id={EXPORT_ID} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Customization Controls */}
        <aside className="lg:col-span-4 flex flex-col gap-6">
          {/* Template Selection */}
          <section className="bg-surface-container-lowest p-6 rounded-xl shadow-[0_32px_48px_rgba(0,51,88,0.04)]">
            <h3 className="text-lg font-bold text-primary mb-4 flex items-center gap-2 font-headline">
              <LayoutIcon className="w-5 h-5" />
              Selected Template
            </h3>
            <div className="grid grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {templates.map((template) => (
                <button
                  key={template.id}
                  onClick={() => setSelectedTemplate(template.id)}
                  className={cn(
                    "flex flex-col gap-2 p-2 border-2 rounded-lg transition-all",
                    selectedTemplate === template.id ? "border-primary bg-primary/5" : "border-transparent hover:border-outline-variant"
                  )}
                >
                  <div className="aspect-[3/4] bg-surface-container rounded overflow-hidden">
                    <img
                      src={template.image}
                      alt={template.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-bold text-center truncate">{template.name}</span>
                    <span className="text-[8px] text-on-surface-variant text-center uppercase tracking-tighter">{template.category}</span>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Color Palette */}
          <section className="bg-surface-container-lowest p-6 rounded-xl shadow-[0_32px_48px_rgba(0,51,88,0.04)]">
            <h3 className="text-lg font-bold text-primary mb-4 flex items-center gap-2 font-headline">
              <Palette className="w-5 h-5" />
              Brand Palette
            </h3>
            <div className="flex flex-wrap gap-4">
              {colors.map((color) => (
                <button
                  key={color.name}
                  onClick={() => setSelectedColor(color.name)}
                  className={cn(
                    "w-10 h-10 rounded-full ring-2 ring-offset-2 transition-all",
                    color.class,
                    selectedColor === color.name ? "ring-primary" : "ring-transparent hover:ring-outline-variant"
                  )}
                />
              ))}
            </div>
          </section>

          {/* Metadata */}
          <section className="bg-surface-container-low p-6 rounded-xl">
            <h3 className="text-sm font-bold uppercase tracking-widest text-on-surface-variant mb-4 font-headline">Metadata</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-on-surface-variant text-sm">Last Modified</span>
                <span className="font-semibold text-sm">Mar 24, 2026</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-on-surface-variant text-sm">Format</span>
                <span className="font-semibold text-sm">A4 Portrait</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-on-surface-variant text-sm">Pages</span>
                <span className="font-semibold text-sm">2 Documents</span>
              </div>
            </div>
          </section>
        </aside>

        {/* Right: High-Fidelity Preview */}
        <div className="lg:col-span-8 space-y-12">
          {/* Resume Preview */}
          <div className="relative group">
            <div className="absolute -top-6 left-6 bg-primary text-on-primary px-4 py-1 text-xs font-bold rounded-t-lg z-10">RESUME PREVIEW</div>
            <div className="bg-surface-container-low p-4 rounded-lg overflow-auto max-h-[1000px] custom-scrollbar">
              <div className="scale-[0.8] origin-top">
                <ResumeSheet />
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
