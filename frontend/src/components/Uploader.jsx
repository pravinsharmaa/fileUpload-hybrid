import React, { useCallback, useRef, useState, useEffect } from 'react'
import { Upload, X, Check, Image as ImageIcon, Video, Loader2, File } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { uploadImage } from '../services/api';
import { io } from "socket.io-client"

const Uploader = ({ expand, onSuccess }) => {
    const [isDragging, setIsDragging] = useState(false);
    const [uploadedFile, setUploadedFile] = useState(null);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [filePreview, setFilePreview] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const fileRef = useRef(null);
    const socketRef = useRef()

    useEffect(() => {
        socketRef.current = io("http://localhost:5000")

        socketRef.current.on("upload-progress", percent => {
            setUploadProgress(percent)
            if (percent === 100) setIsUploading(false);
        })

        return () => socketRef.current.disconnect();
    }, [])

    const getFileType = (file) => {
        if (file.type.startsWith('image/')) return 'image';
        if (file.type.startsWith('video/')) return 'video';
        return 'other';
    };

    const getFileIcon = (file) => {
        const type = getFileType(file);
        switch(type) {
            case 'image': return <ImageIcon size={28} />;
            case 'video': return <Video size={28} />;
            default: return <File size={28} />;
        }
    };

    const getFileTypeColor = (file) => {
        const type = getFileType(file);
        switch(type) {
            case 'image': return '#8f842c'; // Yellow
            case 'video': return '#a541ff'; // Purple
            default: return '#3fbbfe'; // Blue
        }
    };

    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFileSelect(files[0]);
        }
    }, []);

    const handleFileSelect = async (file) => {
        if (!file) return;

        const fileType = getFileType(file);
        if (fileType === 'other') {
            alert('Please select an image or video file.');
            return;
        }

        setUploadedFile(file);
        setIsUploading(true);
        setUploadProgress(0);

        // Create preview based on file type
        if (fileType === 'image') {
            const previewUrl = URL.createObjectURL(file);
            setFilePreview(previewUrl);
        } else {
            // For videos, we'll just show an icon preview
            setFilePreview(null);
        }

        try {
            const uploadId = crypto.randomUUID();
            socketRef.current.emit("join-upload", uploadId);

            const formData = new FormData();
            formData.append("file", file); // Changed from "image" to "file"

            await uploadImage(formData, uploadId);
            await onSuccess();
            handleReset();
        } catch (error) {
            console.error("Upload failed:", error);
            setIsUploading(false);
        }
    };

    const handleFileInput = (e) => {
        const file = e.target.files[0];
        if (file) {
            handleFileSelect(file);
        }
    };

    const handleClick = () => {
        fileRef.current?.click();
    };

    const handleReset = () => {
        // Clean up object URL
        if (filePreview) {
            URL.revokeObjectURL(filePreview);
        }
        setUploadedFile(null);
        setFilePreview(null);
        setUploadProgress(0);
        setIsUploading(false);
    };

    // Clean up object URL on unmount
    useEffect(() => {
        return () => {
            if (filePreview) {
                URL.revokeObjectURL(filePreview);
            }
        };
    }, [filePreview]);

    const fileType = uploadedFile ? getFileType(uploadedFile) : null;
    const fileIcon = uploadedFile ? getFileIcon(uploadedFile) : null;
    const fileTypeColor = uploadedFile ? getFileTypeColor(uploadedFile) : '#a541ff';

    return (
        <motion.div
            animate={expand ? "expanded" : "collapsed"}
            variants={{
                expanded: {
                    height: "auto",
                    opacity: 1,
                    transition: {
                        height: { duration: .4, ease: "easeInOut" },
                        opacity: { duration: .3 }
                    }
                },
                collapsed: {
                    height: 120,
                    opacity: 1,
                    transition: {
                        height: { duration: .4, ease: "easeInOut" },
                        opacity: { duration: .3 }
                    }
                }
            }}
            className='uploader-wrapper rounded-top-4 overflow-hidden position-relative border-purple'
            style={{
                backgroundColor: '#ffffff',
                boxShadow: '0 2px 70px rgba(165, 65, 255, .4)',
                width: '700px',
                margin: '0 auto'
            }}>
            {/* Decorative elements */}
            <div className="position-absolute top-0 start-0 w-100 h-2"
                style={{
                    background: 'linear-gradient(90deg, #a541ff 0%, #3fbbfe 50%, #8f842c 100%)',
                    opacity: 0.8
                }}></div>

            <div className='container py-4 px-4'>
                <div className='row'>
                    <div className='col-12 text-center mb-3'>
                        <motion.h3
                            className='fw-bold mb-1'
                            style={{
                                color: '#170e77',
                                fontSize: '1.5rem',
                                letterSpacing: '-0.3px'
                            }}
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            Media Upload
                        </motion.h3>
                        <motion.p
                            className='text-muted mb-0'
                            style={{ fontSize: '0.85rem' }}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.1, duration: 0.3 }}
                        >
                            Upload your images and videos
                        </motion.p>
                    </div>
                </div>
                
                <AnimatePresence mode='wait'>
                    {expand &&
                        <motion.div
                            key="uploader-content"
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.3, ease: "easeInOut" }}
                        >
                            <div className='row'>
                                <div className='col-12'>
                                    <motion.div
                                        className={`upload-container position-relative ${isDragging ? 'dragging' : ''} ${uploadedFile ? 'has-file' : ''}`}
                                        onDragOver={handleDragOver}
                                        onDragLeave={handleDragLeave}
                                        onDrop={handleDrop}
                                        onClick={!uploadedFile ? handleClick : undefined}
                                        style={{
                                            cursor: !uploadedFile ? 'pointer' : 'default',
                                            minHeight: '200px',
                                            borderRadius: '12px',
                                            overflow: 'hidden'
                                        }}
                                        whileHover={!uploadedFile ? { scale: 1.02 } : {}}
                                        whileTap={!uploadedFile ? { scale: 0.98 } : {}}
                                    >
                                        <input
                                            ref={fileRef}
                                            type="file"
                                            className='d-none'
                                            onChange={handleFileInput}
                                            multiple={false}
                                            accept="image/*,video/*"
                                        />

                                        {!uploadedFile ? (
                                            <div className={`d-flex justify-content-center align-items-center flex-column p-4 h-100 ${isDragging ? 'dragging-active' : 'upload-ready'}`}
                                                style={{
                                                    borderRadius: '12px',
                                                    border: `2px dashed ${isDragging ? '#a541ff' : '#e2e8f0'}`,
                                                    minHeight: '200px',
                                                    backgroundColor: isDragging ? 'rgba(165, 65, 255, 0.03)' : '#f8fafc'
                                                }}>
                                                <div className="upload-icon-wrapper mb-3 position-relative">
                                                    <motion.div className="upload-icon-circle"
                                                        style={{
                                                            width: '60px',
                                                            height: '60px',
                                                            borderRadius: '50%',
                                                            backgroundColor: isDragging ? 'rgba(165, 65, 255, 0.1)' : 'rgba(165, 65, 255, 0.05)',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center'
                                                        }}
                                                        animate={isDragging ? {
                                                            scale: [1, 1.1, 1],
                                                            rotate: [0, 5, -5, 0]
                                                        } : {}}
                                                        transition={isDragging ? {
                                                            scale: {
                                                                duration: 2,
                                                                repeat: Infinity,
                                                                ease: "easeInOut"
                                                            },
                                                            rotate: {
                                                                duration: 0.5,
                                                                repeat: Infinity,
                                                                ease: "easeInOut"
                                                            }
                                                        } : {}}
                                                    >
                                                        <Upload size={28} color={isDragging ? '#a541ff' : '#94a3b8'} />
                                                    </motion.div>
                                                </div>

                                                <span className='mt-2 fw-medium mb-1' style={{
                                                    color: isDragging ? '#a541ff' : '#334155',
                                                    fontSize: '0.95rem'
                                                }}>
                                                    {isDragging ? 'Release to upload' : 'Drag & drop your files'}
                                                </span>
                                                <span className='my-2 text-muted' style={{ fontSize: '0.85rem' }}>or</span>
                                                <button className='btn btn-purple px-4 py-1 rounded-pill fw-medium' style={{ fontSize: '0.9rem' }}>
                                                    <Upload size={16} className="me-2" />
                                                    Select Files
                                                </button>
                                                <small className='mt-3 text-muted' style={{ fontSize: '0.75rem' }}>
                                                    Images & Videos • Max 100MB
                                                </small>
                                            </div>
                                        ) : (
                                            <div className="position-relative w-100" style={{ minHeight: '200px' }}>
                                                {/* File type background */}
                                                <div className="position-absolute top-0 start-0 w-100 h-100"
                                                    style={{
                                                        background: `linear-gradient(135deg, ${fileTypeColor}15 0%, rgba(63, 187, 254, 0.05) 100%)`,
                                                        borderRadius: '12px',
                                                        zIndex: 1
                                                    }}></div>

                                                {/* File preview */}
                                                <div className="position-absolute top-50 start-50 translate-middle d-flex justify-content-center align-items-center"
                                                    style={{
                                                        width: '100%',
                                                        height: '100%',
                                                        zIndex: 2,
                                                        padding: '15px'
                                                    }}>
                                                    <div className="file-preview-wrapper position-relative"
                                                        style={{
                                                            width: '100%',
                                                            height: '100%',
                                                            borderRadius: '8px',
                                                            overflow: 'hidden',
                                                            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                                                            border: '3px solid white',
                                                            backgroundColor: 'white'
                                                        }}>
                                                        {fileType === 'image' && filePreview ? (
                                                            <motion.img
                                                                src={filePreview}
                                                                alt="Upload preview"
                                                                className="w-100 h-100 object-fit-cover"
                                                                initial={{ filter: "blur(10px)", scale: 1.05 }}
                                                                animate={{
                                                                    filter: uploadProgress < 100 ? 'blur(10px)' : 'blur(0px)',
                                                                    scale: uploadProgress < 100 ? 1.05 : 1
                                                                }}
                                                                transition={{
                                                                    filter: { duration: 0.6, ease: "easeInOut" },
                                                                    scale: { duration: 0.6, ease: "easeInOut" }
                                                                }}
                                                            />
                                                        ) : (
                                                            <div className="w-100 h-100 d-flex flex-column justify-content-center align-items-center"
                                                                style={{ backgroundColor: '#f8fafc' }}>
                                                                <div className="file-type-icon mb-2"
                                                                    style={{ color: fileTypeColor }}>
                                                                    {fileIcon}
                                                                </div>
                                                                <div className="text-center px-3">
                                                                    <p className="fw-medium mb-1" style={{ 
                                                                        color: '#170e77',
                                                                        fontSize: '0.9rem'
                                                                    }}>
                                                                        {fileType === 'video' ? 'Video File' : 'File'}
                                                                    </p>
                                                                    <p className="text-muted mb-0" style={{ fontSize: '0.75rem' }}>
                                                                        {uploadedFile.name}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Loading overlay */}
                                                        {isUploading && (
                                                            <motion.div className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column justify-content-center align-items-center"
                                                                style={{
                                                                    backgroundColor: 'rgba(255, 255, 255, 0.85)',
                                                                    zIndex: 3
                                                                }}
                                                                initial={{ opacity: 0 }}
                                                                animate={{ opacity: 1 }}
                                                                exit={{ opacity: 0 }}
                                                                transition={{ duration: 0.3 }}
                                                            >
                                                                <motion.div
                                                                    className="spinner-container mb-2"
                                                                    animate={{ rotate: 360 }}
                                                                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                                                >
                                                                    <Loader2 size={28} color={fileTypeColor} />
                                                                </motion.div>
                                                                <motion.span
                                                                    className="fw-medium"
                                                                    style={{ color: '#170e77', fontSize: '0.9rem' }}
                                                                    initial={{ opacity: 0, y: 5 }}
                                                                    animate={{ opacity: 1, y: 0 }}
                                                                    transition={{ delay: 0.2 }}
                                                                >
                                                                    Uploading {fileType}...
                                                                </motion.span>
                                                            </motion.div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </motion.div>
                                </div>
                            </div>

                            {/* Progress bar section - Always visible when file is uploaded */}
                            {uploadedFile && (
                                <motion.div
                                    className='row mt-3'
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3, ease: "easeInOut" }}
                                >
                                    <div className='col-12'>
                                        <div className="progress-container p-3 rounded-3"
                                            style={{
                                                backgroundColor: 'rgba(248, 250, 252, 0.9)',
                                                border: '1px solid rgba(165, 65, 255, 0.1)',
                                                boxShadow: '0 4px 15px rgba(23, 14, 119, 0.05)',
                                                backdropFilter: 'blur(8px)'
                                            }}>
                                            <div className="d-flex align-items-center justify-content-between mb-2">
                                                <div className="d-flex align-items-center">
                                                    <motion.div
                                                        className="file-icon-wrapper me-2 position-relative"
                                                        initial={{ scale: 0 }}
                                                        animate={{ scale: 1 }}
                                                        transition={{ duration: 0.3, ease: "backOut" }}
                                                    >
                                                        <div className="file-icon"
                                                            style={{
                                                                width: '36px',
                                                                height: '36px',
                                                                backgroundColor: fileTypeColor,
                                                                borderRadius: '8px',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                color: 'white',
                                                                fontSize: '0.7rem',
                                                                fontWeight: 'bold',
                                                                boxShadow: `0 3px 8px ${fileTypeColor}40`
                                                            }}>
                                                            {fileIcon}
                                                        </div>
                                                    </motion.div>
                                                    <motion.div
                                                        initial={{ opacity: 0, x: -10 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ delay: 0.1, duration: 0.3 }}
                                                    >
                                                        <span style={{
                                                            fontSize: '0.9rem',
                                                            color: '#170e77',
                                                            fontWeight: 600
                                                        }}>
                                                            {uploadedFile.name.length > 20
                                                                ? `${uploadedFile.name.substring(0, 18)}...`
                                                                : uploadedFile.name}
                                                        </span>
                                                        <div className="d-flex align-items-center mt-1">
                                                            <span style={{
                                                                fontSize: '0.75rem',
                                                                color: '#64748b',
                                                                marginRight: '10px'
                                                            }}>
                                                                {(uploadedFile.size / (1024 * 1024)).toFixed(2)} MB
                                                            </span>
                                                            <span className="badge rounded-pill px-2"
                                                                style={{
                                                                    backgroundColor: `${fileTypeColor}20`,
                                                                    color: fileTypeColor,
                                                                    fontSize: '0.65rem',
                                                                    fontWeight: 500
                                                                }}>
                                                                {fileType === 'image' ? 'Image' : 
                                                                 fileType === 'video' ? 'Video' : 'File'}
                                                            </span>
                                                        </div>
                                                    </motion.div>
                                                </div>
                                                <div className="d-flex align-items-center">
                                                    <div className="progress-percentage me-2 text-center"
                                                        style={{
                                                            minWidth: '50px'
                                                        }}>
                                                        <span style={{
                                                            fontSize: '1rem',
                                                            color: uploadProgress === 100 ? '#8f842c' : fileTypeColor,
                                                            fontWeight: 600
                                                        }}>
                                                            {Math.round(uploadProgress)}%
                                                        </span>
                                                    </div>
                                                    <button
                                                        onClick={handleReset}
                                                        className="btn btn-sm rounded-circle"
                                                        style={{
                                                            backgroundColor: `${fileTypeColor}10`,
                                                            color: fileTypeColor,
                                                            border: `1px solid ${fileTypeColor}30`,
                                                            width: '32px',
                                                            height: '32px',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center'
                                                        }}
                                                        title="Cancel upload"
                                                    >
                                                        <X size={16} />
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Animated progress bar */}
                                            <div className="progress-track">
                                                <div className="progress-bar-wrapper position-relative"
                                                    style={{
                                                        height: '6px',
                                                        backgroundColor: `${fileTypeColor}10`,
                                                        borderRadius: '3px',
                                                        overflow: 'hidden'
                                                    }}>
                                                    <motion.div
                                                        className="progress-fill position-absolute top-0 start-0 h-100"
                                                        style={{
                                                            background: `linear-gradient(90deg, ${uploadProgress === 100 ? '#8f842c' : fileTypeColor} 0%, ${uploadProgress === 100 ? '#a8b45c' : fileTypeColor}80 100%)`,
                                                            borderRadius: '3px'
                                                        }}
                                                        initial={{ width: "0%" }}
                                                        animate={{ width: `${uploadProgress}%` }}
                                                        transition={{ duration: 0.3, ease: "easeInOut" }}
                                                    ></motion.div>
                                                </div>
                                            </div>

                                            {/* Status text */}
                                            <div className="text-end mt-1">
                                                <small style={{
                                                    fontSize: '0.75rem',
                                                    color: uploadProgress === 100 ? '#8f842c' : fileTypeColor,
                                                    fontWeight: 500,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'flex-end'
                                                }}>
                                                    {uploadProgress === 100 ? (
                                                        <>
                                                            <Check size={12} className="me-1" />
                                                            Upload completed
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Loader2 size={10} className="me-1 rotate" />
                                                            {isUploading ? 'Uploading...' : 'Processing...'}
                                                        </>
                                                    )}
                                                </small>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </motion.div>}
                </AnimatePresence>
            </div>
        </motion.div>
    )
}

export default Uploader