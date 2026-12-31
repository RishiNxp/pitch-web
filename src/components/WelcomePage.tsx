import { useEffect, useRef } from 'react';
import ChromeSculpture from './ChromeSculpture';
import Icon from './Icon';

import { downloads, windowsVersion, macVersion, windowsNotes, macNotes } from '../downloads';

function DownloadIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5" />
  </svg>;
}

type WelcomeProps = {
  onStart: () => void;
  onOpenFile: () => void;
  onGuide: () => void;
  hasLayout: boolean;
};

export default function WelcomePage({ onStart, onOpenFile, onGuide, hasLayout }: WelcomeProps) {
  const instructions = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (location.hash === '#downloads') document.getElementById('downloads')?.scrollIntoView();
  }, []);

  return <main className="pitch-front web-home">
    <header className="pitch-mast">
      <img src="./pitch-logo.png" alt=""/><strong>Pitch</strong>
      <nav aria-label="Pitch help">
        <button onClick={onGuide}>Guided build</button>
        <button onClick={() => instructions.current?.showModal()} aria-haspopup="dialog">Install help</button>
      </nav>
    </header>
    <div className="web-hero">
      <ChromeSculpture/>
      <section className="pitch-intro" aria-labelledby="welcome-title">
        <h1 id="welcome-title">Design your<br/>drivetrain.</h1>
        <p>Lay out gears and pulleys, fit belts, and check how fast each shaft turns.</p>
        <div className="pitch-launch">
          <button className="welcome-primary" onClick={onStart}>
            {hasLayout ? 'Resume layout' : 'Open web editor'} <Icon name="arrow-right" size={18}/>
          </button>
          <button className="open-layout" onClick={onOpenFile}><Icon name="folder" size={17}/>Open saved layout</button>
        </div>
      </section>
    </div>
    <section className="web-downloads" aria-labelledby="downloads-title" id="downloads">
      <div>
        <h2 id="downloads-title">Download Pitch</h2>
        <p>Windows {windowsVersion} · Mac {macVersion}</p>
      </div>
      <div className="download-links">
        {downloads.map(({platform, detail, url}) => <a href={url} key={url} aria-label={'Download for ' + platform + ' ' + detail}
          aria-describedby={platform !== 'Windows' ? 'mac-note' : 'windows-note'}>
          <span><strong>{platform}</strong><small>{detail}</small></span><DownloadIcon/>
        </a>)}
      </div>
      <p className="download-notes">
        <span id="windows-note">Windows may warn about an unknown publisher.</span>{' '}
        <span id="mac-note">Mac previews aren’t notarized. If macOS blocks the app, use the web editor.</span>
      </p>
    </section>
    <dialog ref={instructions} className="pitch-help install-guide" aria-labelledby="install-title">
      <header><h2 id="install-title">Install Pitch</h2>
        <button aria-label="Close install help" onClick={() => instructions.current?.close()}><Icon name="close"/></button>
      </header>
      <p>Choose <b>Save file</b> before switching devices or browsers. Open the JSON file in Pitch to continue. Each app and website keeps its own autosave.</p>
      <h3>Windows x64</h3>
      <p>Run the EXE and launch Pitch from Start. The installer has no Windows publisher certificate. Future updates appear on the welcome screen.</p>
      <h3>Mac preview</h3>
      <p>In the Apple menu, open <b>About This Mac</b>. Choose Apple Silicon for an M-series chip or Intel for an Intel processor. Unzip the download, then move Pitch.app to Applications.</p>
      <p>These previews have no Apple notarization. If your computer blocks installation, open the web editor instead.</p>
      <a href={windowsNotes}>Windows release notes</a>
      <a href={macNotes}>Mac release notes</a>
    </dialog>
  </main>;
}
