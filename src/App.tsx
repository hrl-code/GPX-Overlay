import { useState } from 'react';
import TitleBar from './components/TitleBar';
import Sidebar from './components/Sidebar';
import PreviewPanel from './components/PreviewPanel';
import Timeline from './components/Timeline';
import PlaybackControls from './components/PlaybackControls';
import StyleEditor from './components/StyleEditor';
import VideoEditorPanel from './components/VideoEditorPanel';
import ExportPanel from './components/ExportPanel';
import { usePlayback } from './hooks/usePlayback';

function App() {
  const [showStyleEditor, setShowStyleEditor] = useState(false);
  const [showVideoEditor, setShowVideoEditor] = useState(false);
  const [videoEditorTab, setVideoEditorTab] = useState<'trim' | 'transform' | 'filters' | 'speed'>('trim');
  const [showExportPanel, setShowExportPanel] = useState(false);

  // Initialize playback system
  usePlayback();

  const openVideoEditor = (tab: 'trim' | 'transform' | 'filters' | 'speed' = 'trim') => {
    setVideoEditorTab(tab);
    setShowVideoEditor(true);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      <TitleBar />
      
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden', minHeight: 0 }}>
        <Sidebar
          onOpenStyleEditor={() => setShowStyleEditor(true)}
          onOpenVideoEditor={() => openVideoEditor()}
          onOpenExport={() => setShowExportPanel(true)}
        />
        
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <PreviewPanel />
          <Timeline 
            height={200} 
            onOpenVideoEditor={() => openVideoEditor()}
            onOpenVideoEditorWithTab={(tab) => openVideoEditor(tab)}
          />
          <PlaybackControls />
        </div>
      </div>

      {showStyleEditor && (
        <StyleEditor onClose={() => setShowStyleEditor(false)} />
      )}

      {showVideoEditor && (
        <VideoEditorPanel 
          onClose={() => setShowVideoEditor(false)} 
          initialTab={videoEditorTab}
        />
      )}

      {showExportPanel && (
        <ExportPanel onClose={() => setShowExportPanel(false)} />
      )}
    </div>
  );
}

export default App;
