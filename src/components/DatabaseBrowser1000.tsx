// =====================================================================
// koomRo - Catalog Browser Component
// Author: Sayema Fatema Jahan
// Institution: Presidency University | Student ID: 232044038
// =====================================================================

import React, { useState, useMemo } from 'react';
import { Database, Search, Plus, Play, AlertCircle } from 'lucide-react';
import { BangladeshiSong } from '../types/music';
import { audioEngine } from '../services/audioEngine';

interface DatabaseBrowser1000Props {
  songs: BangladeshiSong[];
  onAddSong: (newSong: BangladeshiSong) => void;
  onAnalyzeAgainstSong: (song: BangladeshiSong) => void;
}

export const DatabaseBrowser1000: React.FC<DatabaseBrowser1000Props> = ({
  songs,
  onAddSong,
  onAnalyzeAgainstSong
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedGenre, setSelectedGenre] = useState<string>('all');
  const [filterDawLoopOnly, setFilterDawLoopOnly] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [inspectingSong, setInspectingSong] = useState<BangladeshiSong | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);

  const [newTitle, setNewTitle] = useState('');
  const [newArtist, setNewArtist] = useState('');
  const [newGenre, setNewGenre] = useState<BangladeshiSong['genre']>('Bangla Rock');
  const [newBpm, setNewBpm] = useState(105);
  const [newKey, setNewKey] = useState('D Minor');
  const [newDawLoop, setNewDawLoop] = useState(false);
  const [youtubeSourceUrl, setYoutubeSourceUrl] = useState('');

  const pageSize = 15;

  const genres = [
    'all',
    'Bangla Rock',
    'Rabindra Sangeet',
    'Nazrul Geeti',
    'Baul & Folk',
    'Modern Adhunik',
    'Fusion & Pop',
    'Indie Alternative',
    'Hip Hop & Desi Trap',
    'Classical & Instrumental',
    'Patriotic'
  ];

  const filteredSongs = useMemo(() => {
    return songs.filter(s => {
      const matchesSearch =
        s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.isrc.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.key.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesGenre = selectedGenre === 'all' || s.genre === selectedGenre;
      const matchesDaw = !filterDawLoopOnly || s.containsKnownDAWLoop;

      return matchesSearch && matchesGenre && matchesDaw;
    });
  }, [songs, searchQuery, selectedGenre, filterDawLoopOnly]);

  const totalPages = Math.ceil(filteredSongs.length / pageSize);
  const paginatedSongs = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredSongs.slice(start, start + pageSize);
  }, [filteredSongs, currentPage]);

  const handleCreateSong = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newArtist.trim()) return;

    const newId = `bd-song-custom-${Date.now()}`;
    const newCatalogNum = songs.length + 1;
    const song: BangladeshiSong = {
      id: newId,
      catalogNumber: newCatalogNum,
      title: newTitle.trim(),
      artist: newArtist.trim(),
      genre: newGenre,
      year: 2026,
      bpm: Number(newBpm),
      key: newKey,
      duration: '3:30',
      durationSeconds: 210,
      isrc: `BD-YT7-26-${String(newCatalogNum).padStart(5, '0')}`,
      publisher: youtubeSourceUrl ? 'YouTube Extracted Master' : 'Independent Author Archive',
      acousticFingerprintHash: `fp_${Math.random().toString(16).slice(2, 14)}`,
      merkleStemRoot: `0x${Math.random().toString(16).slice(2, 42)}`,
      neuralVectorSignature: [0.65, 0.42, 0.88, 0.31, 0.55],
      containsKnownDAWLoop: newDawLoop,
      dawLoopType: newDawLoop ? 'Cakewalk Koto Beat' : 'None',
      youtubeContentIdStatus: 'Protected / Monitored',
      dspStatus: 'Cleared for All DSPs'
    };

    onAddSong(song);
    setIsAddModalOpen(false);
    setNewTitle('');
    setNewArtist('');
  };

  const playSongPreview = (song: BangladeshiSong) => {
    let presetType: 'koto-folk-synth' | 'rock-riff' | 'rabindra-cover' = 'koto-folk-synth';
    if (song.genre === 'Bangla Rock' || song.genre === 'Indie Alternative') presetType = 'rock-riff';
    else if (song.genre === 'Rabindra Sangeet' || song.genre === 'Nazrul Geeti') presetType = 'rabindra-cover';

    const buffer = audioEngine.generatePresetAudioBuffer(presetType, 8);
    audioEngine.playBuffer(buffer, 0);
  };

  return (
    <div className="bg-white border border-neutral-200 rounded-xl p-6 shadow-xs space-y-6 text-black">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-200">
        <div>
          <h2 className="text-base font-gaming font-bold text-orange-600 flex items-center gap-2">
            <Database className="w-4 h-4 text-orange-600" />
            <span>Reference Music Metadata Registry (Demo Catalog)</span>
          </h2>
          <p className="text-xs text-neutral-600 mt-0.5">
            Note: Real uploaded audio scans use your indexed audio files inside ai_engine/data/raw_audio/reference_tracks/
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-xs font-mono text-neutral-700">
            Total Records: <span className="text-orange-600 font-bold">{songs.length}</span>
          </div>
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="px-3 py-1.5 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors flex items-center gap-1.5 shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Metadata Entry
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-neutral-400" />
            <input
              type="text"
              placeholder="Search by song title, artist, ISRC, or key..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-white border border-neutral-300 text-xs text-black pl-9 pr-4 py-2 rounded-lg focus:outline-none focus:border-orange-600 font-mono"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setFilterDawLoopOnly(!filterDawLoopOnly);
              setCurrentPage(1);
            }}
            className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 ${
              filterDawLoopOnly
                ? 'bg-orange-50 border-orange-600 text-orange-700 font-bold'
                : 'bg-neutral-50 border-neutral-300 text-black hover:bg-neutral-100'
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5 text-orange-600" />
            Show Stock DAW Loop Songs Only ({songs.filter(s => s.containsKnownDAWLoop).length})
          </button>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          {genres.map(g => (
            <button
              type="button"
              key={g}
              onClick={() => {
                setSelectedGenre(g);
                setCurrentPage(1);
              }}
              className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                selectedGenre === g
                  ? 'bg-orange-600 text-white font-bold'
                  : 'bg-neutral-50 text-black hover:bg-neutral-100 border border-neutral-200'
              }`}
            >
              {g === 'all' ? 'All Genres' : g}
            </button>
          ))}
        </div>
      </div>

      <div className="border border-neutral-200 rounded-lg overflow-hidden bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 text-neutral-700 border-b border-neutral-200 font-mono text-[11px]">
              <tr>
                <th className="py-2.5 px-3 w-12 text-center">#</th>
                <th className="py-2.5 px-3">Title & Artist</th>
                <th className="py-2.5 px-3">Genre</th>
                <th className="py-2.5 px-3 text-right">Tempo & Key</th>
                <th className="py-2.5 px-3">DAW Loop Flag</th>
                <th className="py-2.5 px-3">ISRC Code</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {paginatedSongs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-neutral-500 font-mono text-xs">
                    No songs match your query. Try resetting filters.
                  </td>
                </tr>
              ) : (
                paginatedSongs.map((song) => (
                  <tr key={song.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="py-2.5 px-3 font-mono text-neutral-500 text-center text-[11px] tabular-nums">
                      {song.catalogNumber}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-black text-xs">{song.title}</div>
                      <div className="text-[11px] text-neutral-600">{song.artist} ({song.year})</div>
                    </td>
                    <td className="py-2.5 px-3 text-neutral-800 text-[11px]">
                      {song.genre}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-neutral-800 tabular-nums text-[11px]">
                      {song.bpm} BPM · {song.key}
                    </td>
                    <td className="py-2.5 px-3">
                      {song.containsKnownDAWLoop ? (
                        <span className="text-[10px] font-mono text-orange-700 bg-orange-50 px-1.5 py-0.5 rounded border border-orange-200">
                          {song.dawLoopType}
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono text-neutral-500">
                          Clean Master
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-neutral-600 text-[10px]">
                      {song.isrc}
                    </td>
                    <td className="py-2.5 px-3 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => playSongPreview(song)}
                        title="Audition synthesized preview"
                        className="p-1 rounded bg-neutral-100 hover:bg-neutral-200 text-black transition-colors inline-flex"
                      >
                        <Play className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setInspectingSong(song)}
                        className="px-2 py-1 text-[10px] font-semibold text-orange-600 bg-orange-50 hover:bg-orange-100 border border-orange-200 rounded transition-colors inline-flex"
                      >
                        Inspect
                      </button>
                      <button
                        type="button"
                        onClick={() => onAnalyzeAgainstSong(song)}
                        className="px-2 py-1 text-[10px] font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded transition-colors inline-flex"
                      >
                        Match Test
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-3 bg-neutral-50 border-t border-neutral-200 flex items-center justify-between text-xs font-mono text-neutral-600">
          <div>
            Showing {(currentPage - 1) * pageSize + 1} - {Math.min(currentPage * pageSize, filteredSongs.length)} of {filteredSongs.length} songs
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-2.5 py-1 rounded bg-white hover:bg-neutral-100 disabled:opacity-40 border border-neutral-300 text-black transition-colors"
            >
              Prev
            </button>
            <span className="px-2 text-neutral-700">
              Page {currentPage} of {Math.max(1, totalPages)}
            </span>
            <button
              type="button"
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className="px-2.5 py-1 rounded bg-white hover:bg-neutral-100 disabled:opacity-40 border border-neutral-300 text-black transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {inspectingSong && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-neutral-200 rounded-xl max-w-lg w-full p-6 space-y-4 shadow-xl text-black">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-orange-600">{inspectingSong.title}</h3>
                <p className="text-xs text-neutral-600">{inspectingSong.artist} · {inspectingSong.year} · {inspectingSong.genre}</p>
              </div>
              <button
                type="button"
                onClick={() => setInspectingSong(null)}
                className="text-neutral-500 hover:text-black text-xs font-mono"
              >
                ✕ Close
              </button>
            </div>

            <div className="space-y-3 pt-2 text-xs">
              <div className="p-3 bg-neutral-50 rounded-lg border border-neutral-200 space-y-1">
                <span className="font-mono text-orange-600 text-[11px] font-bold block">Acoustic Fingerprint:</span>
                <span className="font-mono text-black text-xs break-all">{inspectingSong.acousticFingerprintHash}</span>
              </div>
              <div className="p-3 bg-neutral-50 rounded-lg border border-neutral-200 space-y-1">
                <span className="font-mono text-orange-600 text-[11px] font-bold block">Neural Sample Vector:</span>
                <span className="font-mono text-black text-xs">[{inspectingSong.neuralVectorSignature.join(', ')}]</span>
              </div>
            </div>

            <div className="pt-3 border-t border-neutral-200 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  onAnalyzeAgainstSong(inspectingSong);
                  setInspectingSong(null);
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors"
              >
                Set as Active Target Song
              </button>
            </div>
          </div>
        </div>
      )}

      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleCreateSong} className="bg-white border border-neutral-200 rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl text-black">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-orange-600">Add Reference Track Metadata</h3>
                <p className="text-xs text-neutral-600">Append entry into local catalog browser</p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-neutral-500 hover:text-black text-xs font-mono"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 pt-1 text-xs">
              <div>
                <label className="block text-black font-medium mb-1">Song Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-white border border-neutral-300 rounded-lg px-3 py-2 text-black text-xs focus:outline-none focus:border-orange-600"
                />
              </div>
              <div>
                <label className="block text-black font-medium mb-1">Artist / Band Name</label>
                <input
                  type="text"
                  required
                  value={newArtist}
                  onChange={(e) => setNewArtist(e.target.value)}
                  className="w-full bg-white border border-neutral-300 rounded-lg px-3 py-2 text-black text-xs focus:outline-none focus:border-orange-600"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-black font-medium mb-1">Genre</label>
                  <select
                    value={newGenre}
                    onChange={(e) => setNewGenre(e.target.value as BangladeshiSong['genre'])}
                    className="w-full bg-white border border-neutral-300 rounded-lg px-2.5 py-2 text-black text-xs focus:outline-none focus:border-orange-600"
                  >
                    {genres.filter(g => g !== 'all').map(g => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-black font-medium mb-1">Musical Key</label>
                  <input
                    type="text"
                    value={newKey}
                    onChange={(e) => setNewKey(e.target.value)}
                    className="w-full bg-white border border-neutral-300 rounded-lg px-3 py-2 text-black text-xs focus:outline-none focus:border-orange-600 font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-black font-medium mb-1">Tempo (BPM)</label>
                  <input
                    type="number"
                    min="40"
                    max="220"
                    value={newBpm}
                    onChange={(e) => setNewBpm(parseInt(e.target.value, 10) || 105)}
                    className="w-full bg-white border border-neutral-300 rounded-lg px-3 py-2 text-black text-xs focus:outline-none focus:border-orange-600 font-mono"
                  />
                </div>
                <div className="flex flex-col justify-end pb-1">
                  <label className="flex items-center gap-2 cursor-pointer text-black text-xs">
                    <input
                      type="checkbox"
                      checked={newDawLoop}
                      onChange={(e) => setNewDawLoop(e.target.checked)}
                      className="rounded accent-orange-600"
                    />
                    <span>Has Cakewalk Koto / DAW Loop</span>
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-black font-medium mb-1">YouTube URL (Optional)</label>
                <input
                  type="text"
                  value={youtubeSourceUrl}
                  onChange={(e) => setYoutubeSourceUrl(e.target.value)}
                  className="w-full bg-white border border-neutral-300 rounded-lg px-3 py-2 text-black text-xs focus:outline-none focus:border-orange-600 font-mono"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-neutral-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="px-3 py-1.5 text-xs font-semibold text-neutral-600 hover:text-black"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors"
              >
                Save Entry
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
