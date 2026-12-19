import { useState, useRef, useEffect, useCallback } from 'react';
import { createIssue } from '../../services/issueService';
import { ISSUE_CATEGORIES } from '../../config/constants';
import { useNavigate, Link } from 'react-router-dom';
import { 
    FaMapMarkerAlt, 
    FaCamera, 
    FaUpload, 
    FaArrowLeft, 
    FaCheckCircle, 
    FaTimes, 
    FaSpinner, 
    FaExclamationTriangle,
    FaShieldAlt,
    FaClock,
    FaLightbulb,
    FaPhoneAlt
} from 'react-icons/fa';

const ReportIssue = () => {
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState('Road');
    const [description, setDescription] = useState('');
    const [location, setLocation] = useState('');
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [showCamera, setShowCamera] = useState(false);
    const [locating, setLocating] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const fileInputRef = useRef(null);
    const streamRef = useRef(null);
    const previewUrlRef = useRef(null);
    const navigate = useNavigate();

    const stopCamera = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        if (videoRef.current && videoRef.current.srcObject) {
            videoRef.current.srcObject = null;
        }
        setShowCamera(false);
    }, []);

    useEffect(() => {
        if (showCamera && videoRef.current && streamRef.current) {
            videoRef.current.srcObject = streamRef.current;
        }
    }, [showCamera]);

    useEffect(() => {
        return () => {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
                streamRef.current = null;
            }
            if (previewUrlRef.current) {
                URL.revokeObjectURL(previewUrlRef.current);
                previewUrlRef.current = null;
            }
        };
    }, []);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (previewUrlRef.current) {
                URL.revokeObjectURL(previewUrlRef.current);
            }
            const nextUrl = URL.createObjectURL(file);
            previewUrlRef.current = nextUrl;
            setImage(file);
            setImagePreview(nextUrl);
        }
    };

    const removeImage = () => {
        setImage(null);
        if (previewUrlRef.current) {
            URL.revokeObjectURL(previewUrlRef.current);
            previewUrlRef.current = null;
        }
        setImagePreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const startCamera = async () => {
        setError('');
        if (!navigator.mediaDevices?.getUserMedia) {
            setError('Camera access is not supported in this browser.');
            return;
        }
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
            streamRef.current = stream;
            setShowCamera(true);
        } catch (err) {
            console.error("Camera access error:", err);
            setError("Could not access camera. Please check camera permissions or upload an image file instead.");
            setShowCamera(false);
        }
    };

    const capturePhoto = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (video && canvas) {
            const context = canvas.getContext('2d');
            canvas.width = video.videoWidth || 640;
            canvas.height = video.videoHeight || 480;
            context.drawImage(video, 0, 0, canvas.width, canvas.height);

            canvas.toBlob((blob) => {
                if (blob) {
                    const file = new File([blob], `civic_report_${Date.now()}.jpg`, { type: 'image/jpeg' });
                    if (previewUrlRef.current) {
                        URL.revokeObjectURL(previewUrlRef.current);
                    }
                    const nextUrl = URL.createObjectURL(file);
                    previewUrlRef.current = nextUrl;
                    setImage(file);
                    setImagePreview(nextUrl);
                    stopCamera();
                }
            }, 'image/jpeg', 0.85);
        }
    };

    const handleLocation = () => {
        if (!navigator.geolocation) {
            setError('Geolocation is not supported by your browser.');
            return;
        }

        setLocating(true);
        setError('');
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude.toFixed(5);
                const lng = position.coords.longitude.toFixed(5);
                setLocation(`Lat: ${lat}, Lng: ${lng}`);
                setLocating(false);
            },
            (err) => {
                console.warn('Geolocation error:', err);
                setError('Unable to retrieve GPS location. Please enter your street address or landmark manually.');
                setLocating(false);
            },
            { enableHighAccuracy: true, timeout: 8000 }
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!title.trim() || !description.trim()) {
            setError('Title and detailed description are required.');
            return;
        }

        setSubmitting(true);

        const formData = new FormData();
        formData.append('title', title.trim());
        formData.append('category', category);
        formData.append('description', description.trim());
        formData.append('location', location.trim());
        if (image) {
            formData.append('image', image);
        }

        try {
            await createIssue(formData);
            navigate('/issues');
        } catch (err) {
            console.error('Submission error:', err);
            setError(err.response?.data?.error || 'Failed to submit issue report. Please check your inputs.');
        } finally {
            setSubmitting(false);
        }
    };

    const categories = ISSUE_CATEGORIES;

    return (
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Header with Back button */}
            <div>
                <Link to="/issues" className="btn btn-ghost btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--slate-600)', marginBottom: '0.75rem' }}>
                    <FaArrowLeft size={12} /> Back to Issues
                </Link>
                <h1 className="page-title">Report a Civic Concern</h1>
                <p className="page-description">
                    Submit public infrastructure or safety concerns directly to municipal department managers.
                </p>
            </div>

            {error && (
                <div className="alert alert-danger" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <FaExclamationTriangle size={16} />
                    <span>{error}</span>
                </div>
            )}

            <div className="report-layout">
                <form onSubmit={handleSubmit} className="card card-padding" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {/* Issue Title */}
                <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">
                        Issue Title <span className="required">*</span>
                    </label>
                    <input
                        type="text"
                        className="form-control"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Hazardous pothole near 5th cross junction"
                        required
                    />
                    <span className="form-hint">A concise summary of what needs repair or attention.</span>
                </div>

                {/* Category Selection Grid */}
                <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">
                        Category <span className="required">*</span>
                    </label>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 120px), 1fr))',
                        gap: '10px'
                    }}>
                        {categories.map(cat => {
                            const isSelected = category === cat.id;
                            return (
                                <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() => setCategory(cat.id)}
                                    style={{
                                        padding: '12px 10px',
                                        borderRadius: 'var(--radius-md)',
                                        border: isSelected ? '2px solid var(--primary-600)' : '1px solid var(--border-color)',
                                        background: isSelected ? 'var(--primary-50)' : 'white',
                                        color: isSelected ? 'var(--primary-800)' : 'var(--slate-700)',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        gap: '6px',
                                        cursor: 'pointer',
                                        transition: 'all 0.15s ease',
                                        fontWeight: isSelected ? 700 : 500,
                                        fontSize: '0.85rem'
                                    }}
                                >
                                    <span style={{ fontSize: '1.4rem' }}>{cat.icon}</span>
                                    <span>{cat.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Description */}
                <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">
                        Detailed Description <span className="required">*</span>
                    </label>
                    <textarea
                        className="form-control"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Describe the severity, duration, hazards, and exact reference points to help city teams triage quickly..."
                        rows="4"
                        required
                    />
                    <span className="form-hint">Please provide as much relevant context as possible.</span>
                </div>

                {/* Location with GPS Helper */}
                <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">
                        Location / Address
                    </label>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <input
                            type="text"
                            className="form-control"
                            style={{ flex: 1, minWidth: 'min(100%, 200px)' }}
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder="Street address, nearest landmark, or ward number"
                        />
                        <button
                            type="button"
                            onClick={handleLocation}
                            disabled={locating}
                            className="btn btn-secondary"
                            style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: '6px', minHeight: '42px' }}
                            title="Auto-detect GPS coordinates"
                        >
                            {locating ? <FaSpinner className="fa-spin" /> : <FaMapMarkerAlt color="var(--primary-600)" />}
                            {locating ? 'Locating...' : 'Auto GPS'}
                        </button>
                    </div>
                </div>

                {/* Photo Upload & Camera Showcase */}
                <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">
                        Attach Evidence Photo <span style={{ color: 'var(--slate-400)', fontWeight: 400 }}>(Recommended)</span>
                    </label>

                    {/* Hidden Native File Input */}
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept="image/*"
                        style={{ display: 'none' }}
                    />

                    {imagePreview ? (
                        <div style={{
                            position: 'relative',
                            borderRadius: 'var(--radius-md)',
                            overflow: 'hidden',
                            border: '1px solid var(--border-color)',
                            background: 'var(--slate-900)',
                            maxHeight: '280px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <img
                                src={imagePreview}
                                alt="Issue Preview"
                                style={{ maxHeight: '280px', width: '100%', objectFit: 'contain' }}
                            />
                            <button
                                type="button"
                                onClick={removeImage}
                                style={{
                                    position: 'absolute',
                                    top: '10px',
                                    right: '10px',
                                    background: 'rgba(15, 23, 42, 0.8)',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '50%',
                                    width: '32px',
                                    height: '32px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer'
                                }}
                                title="Remove photo"
                            >
                                <FaTimes size={14} />
                            </button>
                        </div>
                    ) : (
                        <div style={{
                            border: '2px dashed var(--slate-300)',
                            borderRadius: 'var(--radius-md)',
                            padding: '1.75rem 1rem',
                            textAlign: 'center',
                            background: 'var(--slate-50)',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '0.75rem'
                        }}>
                            <div style={{
                                width: '48px',
                                height: '48px',
                                borderRadius: '50%',
                                background: 'white',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'var(--slate-500)',
                                boxShadow: 'var(--shadow-xs)'
                            }}>
                                <FaUpload size={18} />
                            </div>

                            <div>
                                <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--slate-700)' }}>
                                    Upload a photo of the problem
                                </div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--slate-400)' }}>
                                    Supports JPG, PNG, WebP up to 10MB
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="btn btn-secondary btn-sm"
                                >
                                    <FaUpload size={12} /> Choose File
                                </button>
                                <button
                                    type="button"
                                    onClick={startCamera}
                                    className="btn btn-outline btn-sm"
                                >
                                    <FaCamera size={12} /> Open Camera
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Camera Modal */}
                    {showCamera && (
                        <div style={{
                            marginTop: '1rem',
                            padding: '1rem',
                            background: 'var(--slate-900)',
                            borderRadius: 'var(--radius-md)',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '1rem'
                        }}>
                            <video
                                ref={videoRef}
                                autoPlay
                                playsInline
                                style={{ width: '100%', maxWidth: '380px', borderRadius: '8px' }}
                            />
                            <canvas ref={canvasRef} style={{ display: 'none' }} />
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <button
                                    type="button"
                                    onClick={capturePhoto}
                                    className="btn btn-primary btn-sm"
                                >
                                    <FaCamera size={12} /> Capture Photo
                                </button>
                                <button
                                    type="button"
                                    onClick={stopCamera}
                                    className="btn btn-secondary btn-sm"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Submission CTA */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', paddingTop: '1rem', borderTop: '1px solid var(--border-color)', flexWrap: 'wrap' }}>
                    <Link to="/issues" className="btn btn-secondary" style={{ flex: '1 1 auto', minWidth: '100px', textAlign: 'center' }}>
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        disabled={submitting}
                        className="btn btn-primary"
                        style={{ padding: '0.75rem 1.75rem', flex: '2 1 auto', minWidth: '160px' }}
                    >
                        {submitting ? (
                            <>
                                <FaSpinner className="fa-spin" /> Submitting Report...
                            </>
                        ) : (
                            <>
                                <FaCheckCircle /> Submit Issue Report
                            </>
                        )}
                    </button>
                </div>
            </form>

            {/* Guidance & Process Sidebar */}
            <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {/* Municipal Workflow Steps */}
                <div className="card card-padding" style={{ borderLeft: '4px solid var(--primary-600)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.85rem' }}>
                        <FaClock style={{ color: 'var(--primary-600)', fontSize: '1rem' }} />
                        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0, color: 'var(--slate-900)' }}>
                            Resolution Workflow
                        </h3>
                    </div>
                    <ol style={{ margin: 0, paddingLeft: '1.2rem', display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.825rem', color: 'var(--slate-600)' }}>
                        <li>
                            <strong style={{ color: 'var(--slate-800)' }}>Triage & Routing:</strong> Ticket is automatically routed to the relevant municipal zonal office.
                        </li>
                        <li>
                            <strong style={{ color: 'var(--slate-800)' }}>Field Inspection:</strong> Municipal crews inspect the site within 24–48 business hours.
                        </li>
                        <li>
                            <strong style={{ color: 'var(--slate-800)' }}>Civic Verification:</strong> Once resolved, photo proof is posted for public verification.
                        </li>
                    </ol>
                </div>

                {/* Helpful Reporting Tips */}
                <div className="card card-padding">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.85rem' }}>
                        <FaLightbulb style={{ color: '#f59e0b', fontSize: '1rem' }} />
                        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0, color: 'var(--slate-900)' }}>
                            Tips for Fast Action
                        </h3>
                    </div>
                    <ul style={{ margin: 0, paddingLeft: '1.2rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.825rem', color: 'var(--slate-600)' }}>
                        <li>
                            <strong style={{ color: 'var(--slate-800)' }}>Attach clear photos:</strong> Visual evidence speeds up priority classification by up to 3x.
                        </li>
                        <li>
                            <strong style={{ color: 'var(--slate-800)' }}>Mention landmarks:</strong> Nearby street names, shop corners, or lamp post numbers help repair crews locate issues fast.
                        </li>
                        <li>
                            <strong style={{ color: 'var(--slate-800)' }}>Note safety impact:</strong> Mention if the issue blocks traffic, endangers school children, or floods during rain.
                        </li>
                    </ul>
                </div>

                {/* Emergency Notice */}
                <div style={{
                    padding: '1rem 1.15rem',
                    borderRadius: 'var(--radius-md)',
                    background: '#fef2f2',
                    border: '1px solid #fee2e2',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.4rem'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#dc2626', fontWeight: 700, fontSize: '0.875rem' }}>
                        <FaShieldAlt /> Immediate Emergency?
                    </div>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#991b1b', lineHeight: 1.45 }}>
                        For active gas leaks, fallen live power lines, or active road collapses, please call your local 24/7 disaster helpline immediately.
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px', fontSize: '0.8rem', fontWeight: 700, color: '#b91c1c' }}>
                        <FaPhoneAlt size={11} /> Helpline: 112 / 1912
                    </div>
                </div>
            </aside>
            </div>
        </div>
    );
};

export default ReportIssue;
