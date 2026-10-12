import React, { useEffect, useRef } from 'react';

interface AdsterraVerticalBannerProps {
  className?: string;
}

export const AdsterraVerticalBanner: React.FC<AdsterraVerticalBannerProps> = ({ className = '' }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Clean up container before inserting
    container.innerHTML = '';

    const iframe = document.createElement('iframe');
    iframe.width = '160';
    iframe.height = '300';
    iframe.title = 'Advertisement';
    iframe.style.border = 'none';
    iframe.style.overflow = 'hidden';
    iframe.scrolling = 'no';
    iframe.className = 'block mx-auto';

    container.appendChild(iframe);

    try {
      const doc = iframe.contentWindow?.document || iframe.contentDocument;
      if (doc) {
        doc.open();
        doc.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    body, html {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      background: transparent;
      overflow: hidden;
    }
  </style>
</head>
<body>
  <script type="text/javascript">
    atOptions = {
      'key' : 'f981dde0918e778cc5d62973e5294e10',
      'format' : 'iframe',
      'height' : 300,
      'width' : 160,
      'params' : {}
    };
  </script>
  <script type="text/javascript" src="https://www.highrevenueformat.com/f981dde0918e778cc5d62973e5294e10/invoke.js"></script>
</body>
</html>`);
        doc.close();
      }
    } catch (e) {
      console.warn('Adsterra vertical iframe initialization', e);
    }
  }, []);

  return (
    <div className={`flex flex-col items-center justify-center select-none ${className}`}>
      <span className="text-[10px] uppercase font-bold text-gray-400 tracking-widest mb-1.5">
        Advertisement
      </span>
      <div 
        ref={containerRef} 
        className="w-[160px] h-[300px] min-w-[160px] min-h-[300px] flex items-center justify-center bg-gray-900/60 rounded-xl border border-gray-700/60 shadow-lg overflow-hidden"
        style={{ width: '160px', height: '300px' }}
      />
    </div>
  );
};

export default AdsterraVerticalBanner;
