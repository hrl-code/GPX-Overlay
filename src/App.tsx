import { useState } from 'react';
import TitleBar from './components/TitleBar';
import Sidebar from './components/Sidebar';
import PreviewPanel from './components/PreviewPanel';
import Timeline from './components/Timeline';
import StyleEditor from './components/StyleEditor';
import ExportPanel from './components/ExportPanel';

function App() {
  const [showStyleEditor, setShowStyleEditor] = useState(false);
  const [showExportPanel, setShowExportPanel] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <TitleBar />
      
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar
          onOpenStyleEditor={() => setShowStyleEditor(true)}
          onOpenExport={() => setShowExportPanel(true)}
        />
        
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <PreviewPanel />
          <Timeline />
        </div>
      </div>

      {showStyleEditor && (
        <StyleEditor onClose={() => setShowStyleEditor(false)} />
      )}

      {showExportPanel && (
        <ExportPanel onClose={() => setShowExportPanel(false)} />
      )}
    </div>
  );
}

export default App;
