export const windowsVersion = '1.3.2';
export const macVersion = '1.3.1';
const releases = 'https://github.com/RishiNxp';
const windows = releases + '/pitch-desktop/releases';
const mac = releases + '/pitch-mac/releases';
export const windowsNotes = windows + '/tag/windows-' + windowsVersion;
export const macNotes = mac + '/tag/preview-' + macVersion;
const macDownload = mac + '/download/preview-' + macVersion;
export const downloads = [
  {
    platform: 'Windows', detail: 'x64 · EXE',
    url: windows + '/download/windows-' + windowsVersion + '/Pitch-Windows-x64-Setup.exe',
    bytes: 4394081,
  },
  {
    platform: 'Mac preview', detail: 'Apple Silicon · ZIP',
    url: macDownload + '/Pitch-macOS-arm64.zip',
    bytes: 120475459,
  },
  {
    platform: 'Mac preview', detail: 'Intel · ZIP',
    url: macDownload + '/Pitch-macOS-x64.zip',
    bytes: 128147959,
  },
];
