import React, { useEffect, useState } from 'react';
import { Play, Image as ImageIcon, Video, Loader2, Download, X, Trash2, ExternalLink, Maximize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const Images = ({ files, isLoading, onDelete }) => {
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [mediaType, setMediaType] = useState(''); // 'image' or 'video'

  const getFileType = (url) => {
    const extension = url.split('.').pop().toLowerCase();
    const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg'];
    const videoExtensions = ['mp4', 'webm', 'avi', 'mov', 'mkv'];

    if (imageExtensions.includes(extension)) return 'image';
    if (videoExtensions.includes(extension)) return 'video';
    return 'unknown';
  };

  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }

    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isModalOpen]);

  const getFileName = (url) => {
    return url.split('/').pop();
  };

  const handleMediaClick = (file) => {
    const type = getFileType(file.url);
    setSelectedMedia(file);
    setMediaType(type);
    setIsModalOpen(true);
  };

  const handleDownload = (url, e) => {
    e?.stopPropagation?.();
    const link = document.createElement('a');
    link.href = url;
    link.download = getFileName(url);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDelete = (file, e) => {
    e?.stopPropagation?.();
    if (onDelete) {
      onDelete(file._id);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedMedia(null);
    setMediaType('');
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center py-5">
        <div className="text-center">
          <Loader2 size={40} color="#a541ff" className="rotate mb-3" />
          <p className="text-muted">Loading media...</p>
        </div>
      </div>
    );
  }

  // Empty state
  if (!files || files.length === 0) {
    return (
      <div className="text-center py-5">
        <div className="empty-state-icon mb-3">
          <ImageIcon size={48} color="#e2e8f0" />
        </div>
        <h4 className="fw-medium mb-2" style={{ color: '#64748b' }}>No media found</h4>
        <p className="text-muted">Upload some images or videos to get started</p>
      </div>
    );
  }

  return (
    <>
      <div className="container-fluid px-4 py-4">
        <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 row-cols-xl-5 g-4">
          {files.map((file, index) => {
            const fileType = getFileType(file.url);
            const fileName = getFileName(file.url);

            return (
              <motion.div
                key={file._id || index}
                className="col"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <motion.div
                  className="media-card position-relative rounded-3 overflow-hidden border-0"
                  style={{
                    backgroundColor: '#f8fafc',
                    boxShadow: '0 4px 12px rgba(23, 14, 119, 0.05)',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  whileHover={{ y: -4, boxShadow: '0 12px 24px rgba(23, 14, 119, 0.1)' }}
                  onClick={() => handleMediaClick(file)}
                >
                  {/* Action buttons overlay */}
                  <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-start justify-content-end p-3"
                    style={{
                      zIndex: 2,
                      background: 'linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, transparent 20%)',
                      opacity: 0,
                      transition: 'opacity 0.3s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
                    onMouseLeave={(e) => e.currentTarget.style.opacity = 0}
                  >
                    <div className="d-flex gap-2">
                      <button
                        onClick={(e) => handleDelete(file, e)}
                        className="btn btn-sm rounded-circle"
                        style={{
                          backgroundColor: 'rgba(220, 53, 69, 0.9)',
                          color: 'white',
                          border: 'none',
                          width: '32px',
                          height: '32px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backdropFilter: 'blur(4px)'
                        }}
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownload(file.url, e);
                        }}
                        className="btn btn-sm rounded-circle"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.9)',
                          color: '#170e77',
                          border: 'none',
                          width: '32px',
                          height: '32px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backdropFilter: 'blur(4px)'
                        }}
                        title="Download"
                      >
                        <Download size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="media-preview position-relative" style={{ paddingTop: '75%' }}>
                    {fileType === 'image' ? (
                      <>
                        <img
                          src={file.url}
                          alt={fileName}
                          className="position-absolute top-0 start-0 w-100 h-100 object-fit-cover"
                          loading="lazy"
                          onError={(e) => {
                            e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiNmMGYyZjUiLz48dGV4dCB4PSI1MCUiIHk9IjUwJSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiBmaWxsPSIjOTRhM2I4IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+SW1hZ2Ugbm90IGZvdW5kPC90ZXh0Pjwvc3ZnPg==';
                          }}
                        />
                        <div className="position-absolute bottom-2 end-2">
                          <div className="expand-indicator rounded-circle d-flex align-items-center justify-content-center"
                            style={{
                              width: '28px',
                              height: '28px',
                              backgroundColor: 'rgba(255, 255, 255, 0.9)',
                              backdropFilter: 'blur(4px)'
                            }}
                          >
                            <Maximize2 size={14} color="#170e77" />
                          </div>
                        </div>
                      </>
                    ) : fileType === 'video' ? (
                      <>
                        <div className="position-absolute top-0 start-0 w-100 h-100 bg-dark">
                          <video
                            src={file.url}
                            className="w-100 h-100 object-fit-cover opacity-70"
                            preload="metadata"
                          />
                        </div>
                        <div className="position-absolute top-50 start-50 translate-middle">
                          <div className="play-button rounded-circle d-flex align-items-center justify-content-center"
                            style={{
                              width: '48px',
                              height: '48px',
                              backgroundColor: 'rgba(165, 65, 255, 0.9)',
                              border: '3px solid white',
                              backdropFilter: 'blur(4px)'
                            }}
                          >
                            <Play size={24} color="white" fill="white" />
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center"
                        style={{ backgroundColor: '#f1f5f9' }}>
                        <ImageIcon size={32} color="#94a3b8" />
                        <small className="mt-2 text-muted" style={{ fontSize: '0.75rem' }}>
                          Unsupported format
                        </small>
                      </div>
                    )}

                    {/* File type badge */}
                    <div className="position-absolute top-2 start-2">
                      <span className="badge rounded-pill px-2 py-1"
                        style={{
                          backgroundColor: fileType === 'image'
                            ? 'rgba(143, 132, 44, 0.9)'
                            : fileType === 'video'
                              ? 'rgba(165, 65, 255, 0.9)'
                              : 'rgba(100, 116, 139, 0.9)',
                          color: 'white',
                          fontSize: '0.65rem',
                          fontWeight: 500,
                          backdropFilter: 'blur(4px)'
                        }}
                      >
                        {fileType === 'image' ? 'IMG' : fileType === 'video' ? 'VID' : 'FILE'}
                      </span>
                    </div>
                  </div>

                  <div className="p-3">
                    <div className="d-flex align-items-center justify-content-between">
                      <div className="flex-grow-1 me-2">
                        <p className="mb-0 text-truncate fw-medium" style={{
                          color: '#170e77',
                          fontSize: '0.85rem'
                        }}>
                          {fileName}
                        </p>
                        <small className="text-muted d-flex align-items-center gap-1" style={{ fontSize: '0.7rem' }}>
                          {fileType === 'image' ? (
                            <>
                              <ImageIcon size={10} /> Image
                            </>
                          ) : fileType === 'video' ? (
                            <>
                              <Video size={10} /> Video
                            </>
                          ) : 'File'}
                        </small>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>

        {/* Media Modal */}
        <AnimatePresence>
          {isModalOpen && selectedMedia && (
            <motion.div
              className="modal-overlay position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
              style={{
                backgroundColor: 'rgba(0, 0, 0, 0.9)',
                zIndex: 9999,
                backdropFilter: 'blur(10px)'
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseModal}
            >
              <motion.div
                className="modal-content rounded-4 overflow-hidden position-relative"
                style={{
                  maxWidth: '90vw',
                  maxHeight: '90vh',
                  width: mediaType === 'image' ? 'auto' : '800px',
                  backgroundColor: '#1a1a1a'
                }}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ type: 'spring', damping: 25 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="modal-header d-flex justify-content-between align-items-center p-3 border-bottom border-secondary">
                  <div className="d-flex align-items-center">
                    {mediaType === 'image' ? (
                      <ImageIcon size={20} color="#a541ff" className="me-2" />
                    ) : (
                      <Video size={20} color="#a541ff" className="me-2" />
                    )}
                    <span className="text-white fw-medium">
                      {getFileName(selectedMedia.url)}
                    </span>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <button
                      onClick={() => handleDownload(selectedMedia.url)}
                      className="btn btn-sm rounded-pill d-flex align-items-center gap-1"
                      style={{
                        backgroundColor: 'rgba(165, 65, 255, 0.2)',
                        color: 'white',
                        border: '1px solid rgba(165, 65, 255, 0.3)',
                        padding: '0.25rem 0.75rem',
                        fontSize: '0.8rem'
                      }}
                      title="Download"
                    >
                      <Download size={14} />
                      Download
                    </button>
                    {onDelete && (
                      <button
                        onClick={() => {
                          handleDelete(selectedMedia);
                          handleCloseModal();
                        }}
                        className="btn btn-sm rounded-pill d-flex align-items-center gap-1"
                        style={{
                          backgroundColor: 'rgba(220, 53, 69, 0.2)',
                          color: 'white',
                          border: '1px solid rgba(220, 53, 69, 0.3)',
                          padding: '0.25rem 0.75rem',
                          fontSize: '0.8rem'
                        }}
                        title="Delete"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    )}
                    <button
                      onClick={handleCloseModal}
                      className="btn btn-sm rounded-circle"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                        color: 'white',
                        border: 'none',
                        width: '32px',
                        height: '32px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <X size={18} />
                    </button>
                  </div>
                </div>

                <div className="modal-body p-0 d-flex justify-content-center align-items-center">
                  {mediaType === 'image' ? (
                    <img
                      src={selectedMedia.url}
                      alt={getFileName(selectedMedia.url)}
                      className="img-fluid"
                      style={{
                        maxHeight: '80vh',
                        maxWidth: '100%',
                        objectFit: 'contain'
                      }}
                    />
                  ) : (
                    <video
                      src={selectedMedia.url}
                      controls
                      autoPlay
                      className="w-100"
                      style={{ maxHeight: '70vh' }}
                    >
                      Your browser does not support the video tag.
                    </video>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <style jsx>{`
        .media-card .media-preview::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(to top, rgba(0,0,0,0.1) 0%, transparent 30%);
          opacity: 0;
          transition: opacity 0.3s ease;
        }
        
        .media-card:hover .media-preview::after {
          opacity: 1;
        }
        
        .play-button {
          transition: all 0.3s ease;
        }
        
        .media-card:hover .play-button {
          transform: scale(1.1);
          box-shadow: 0 0 20px rgba(165, 65, 255, 0.5);
        }
        
        .expand-indicator {
          transition: all 0.3s ease;
          opacity: 0;
        }
        
        .media-card:hover .expand-indicator {
          opacity: 1;
        }
        
        .rotate {
          animation: rotate 1.5s linear infinite;
        }
        
        @keyframes rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        .modal-content {
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
        }
        
        @media (max-width: 768px) {
          .modal-header .d-flex {
            flex-wrap: wrap;
            gap: 0.5rem;
          }
          
          .modal-header .btn-sm {
            font-size: 0.7rem;
            padding: 0.2rem 0.5rem;
          }
        }
      `}</style>
    </>
  );
};

export default Images;