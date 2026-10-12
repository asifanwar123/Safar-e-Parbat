import React, { useEffect, useRef } from 'react';

export const AdsterraBanner: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Clean up container before inserting
    container.innerHTML = '';

    const iframe = document.createElement('iframe');
    iframe.width = '728';
    iframe.height = '90';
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
      'key' : '3e9f32b30a4c1596ab75a776426dadbc',
      'format' : 'iframe',
      'height' : 90,
      'width' : 728,
      'params' : {}
    };
  </script>
  <script type="text/javascript" src="https://www.highrevenueformat.com/3e9f32b30a4c1596ab75a776426dadbc/invoke.js"></script>
</body>
</html>`);
        doc.close();
      }
    } catch (e) {
      // Graceful fallback if iframe access is restricted
      console.warn('Adsterra iframe initialization', e);
    }
  }, []);

  return (
    <div className="w-full bg-slate-900/90 border-y border-slate-800/80 py-3 sm:py-4 px-2 select-none relative z-10">
      <div className="max-w-5xl mx-auto flex flex-col items-center justify-center">
        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mb-1.5">
          Advertisement
        </span>
        <div className="w-full overflow-x-auto overflow-y-hidden flex justify-center items-center py-1 scrollbar-none">
          <div 
            ref={containerRef} 
            className="w-[728px] min-w-[728px] h-[90px] flex items-center justify-center bg-slate-950/40 rounded border border-slate-800/50"
            style={{ width: '728px', height: '90px' }}
          />
        </div>
      </div>
    </div>
  );
};

export default AdsterraBanner;
