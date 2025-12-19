import React, { useEffect, useState, useRef } from 'react'
import Nav from '../components/Nav'
import Images from '../components/Images'
import Uploader from '../components/Uploader'
import { ChevronDown, ChevronUp, Upload } from 'lucide-react'
import { deleteFile, fetchAllFiles } from '../services/api'

const Home = () => {
  const [expand, setExpand] = useState(false);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const dragCounter = useRef(0);

  const expandUploader = () => {
    setExpand(prev => !prev);
    if (dragActive) {
      setDragActive(false)
    }
  };

  const fetchFiles = async () => {
    setLoading(true);
    try {
      const res = await fetchAllFiles();
      setFiles(res || []);
    } catch (error) {
      console.error('Error fetching files:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const onUploadSuccess = async () => {
    setDragActive(false);
    setExpand(false)
    await fetchFiles()
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this file?')) {
      try {
        await deleteFile(id);
        await fetchFiles();
      } catch (error) {
        console.error('Error deleting file:', error);
      }
    }
  };

  // Handle drag events
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragIn = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current++;

    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setDragActive(true);
      if (!expand) {
        setExpand(true);
      }
    }
  };

  const handleDragOut = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current--;

    if (dragCounter.current === 0) {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();

    dragCounter.current = 0;
    setDragActive(false);

    // The actual drop will be handled by the Uploader component
  };

  // Set up drag event listeners on mount
  useEffect(() => {
    const onDragEnter = handleDragIn;
    const onDragLeave = handleDragOut;
    const onDragOver = handleDrag;
    const onDrop = handleDrop;

    window.addEventListener('dragenter', onDragEnter);
    window.addEventListener('dragleave', onDragLeave);
    window.addEventListener('dragover', onDragOver);
    window.addEventListener('drop', onDrop);

    return () => {
      window.removeEventListener('dragenter', onDragEnter);
      window.removeEventListener('dragleave', onDragLeave);
      window.removeEventListener('dragover', onDragOver);
      window.removeEventListener('drop', onDrop);
    };
  }, [expand]);

  return (
    <div
      className='position-relative min-vh-100 bg-light'
      onDragEnter={handleDragIn}
      onClick={(e) => {
        if (expand) {
          setExpand(false)
        }
      }}
    >
      {/* Drag Overlay */}
      {dragActive && (
        <div className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-75 d-flex flex-column justify-content-center align-items-center"
          style={{
            zIndex: 80,
            backdropFilter: 'blur(2px)'
          }}
        >
          <div className="text-center p-4">
            <div className="mb-3">
              <Upload size={48} color="white" />
            </div>
            <h4 className="text-white mb-2">Drop files to upload</h4>
            <p className="text-white-50">Release to upload your files</p>
          </div>
        </div>
      )}

      <Nav />
      <div className="container py-4"
      >
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-semibold mb-1">Media Library</h2>
            <p className="text-muted mb-0">
              {files.length} {files.length === 1 ? 'item' : 'items'}
            </p>
          </div>
          <button
            onClick={() => setExpand(true)}
            className="btn btn-purple d-flex align-items-center gap-2"
          >
            <Upload size={16} />
            Upload
          </button>
        </div>

        <Images
          files={files}
          isLoading={loading}
          onDelete={handleDelete}
        />
      </div>

      {/* Uploader */}
      <div className='position-fixed bottom-0 start-50 translate-middle-x' style={{ zIndex: 90 }}
        onClick={(e) => {
          e.stopPropagation()
        }} >
        <div className='position-relative'>
          <button
            className='position-absolute top-0 end-0 translate-middle-y bg-white border rounded-circle d-flex align-items-center justify-content-center'
            style={{
              width: '36px',
              height: '36px',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              border: 'none',
              marginRight: '8px',
              zIndex: 99
            }}
            onClick={expandUploader}
            aria-label={expand ? 'Collapse uploader' : 'Expand uploader'}
          >
            {expand ? (
              <ChevronDown size={20} />
            ) : (
              <ChevronUp size={20} />
            )}
          </button>
        </div>

        <Uploader
          expand={expand}
          onSuccess={() => onUploadSuccess()}
        />
      </div>
      <style>
        {`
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
        }`}
      </style>
    </div>
  )
}

export default Home