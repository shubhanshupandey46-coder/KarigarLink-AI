    
   import { useEffect, useRef, useState } from "react";
   import {
     ArrowLeft,
     ArrowRight,
     Bot,
     BriefcaseBusiness,
     Camera,
     CheckCircle2,
     ChevronRight,
     CircleDollarSign,
     Handshake,
     MapPin,
     Mic,
     Package,
     RotateCcw,
     ShieldCheck,
     Sparkles,
     Square,
     Store,
     Trash2,
     TrendingUp,
     Upload,
     Users,
     X,
   } from "lucide-react";
   
   import "./App.css";
   
   const API_BASE = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");
   
   const rupees = (value) =>
     new Intl.NumberFormat("en-IN", {
       style: "currency",
       currency: "INR",
       minimumFractionDigits: 2,
       maximumFractionDigits: 2,
     }).format(Number(value) || 0);
   
   /* =========================================================
      APP
   ========================================================= */
   
   function App() {
     const [mode, setMode] = useState(null);
     const [captureMode, setCaptureMode] = useState(null);
   
     if (!mode) {
       return (
         <div className="app">
           <div className="background-glow glow-one" />
           <div className="background-glow glow-two" />
   
           <main className="welcome-page">
             <nav className="topbar">
               <Brand />
   
               <div className="status-pill">
                 <span className="status-dot" />
                 AI Market Network
               </div>
             </nav>
   
             <section className="hero">
               <div className="hero-badge">
                 <Bot size={16} />
                 AI-powered market linkage for artisans
               </div>
   
               <h1>
                 Turn your <span>craft</span>
                 <br />
                 into opportunity.
               </h1>
   
               <p className="hero-description">
                 Turn a simple photo and your own voice into a
                 market-ready product. Discover better opportunities
                 and connect with buyers beyond your local market.
               </p>
   
               <div className="mode-grid">
                 <button
                   className="mode-card artisan-card"
                   onClick={() => setMode("artisan")}
                 >
                   <div className="mode-icon">
                     <Store size={27} />
                   </div>
   
                   <div className="mode-content">
                     <span className="mode-label">I AM AN</span>
                     <h2>Artisan</h2>
                     <p>
                       Turn my craft into products,
                       opportunities and business.
                     </p>
                   </div>
   
                   <div className="mode-arrow">
                     <ArrowRight size={20} />
                   </div>
                 </button>
   
                 <button
                   className="mode-card buyer-card"
                   onClick={() => setMode("buyer")}
                 >
                   <div className="mode-icon">
                     <BriefcaseBusiness size={27} />
                   </div>
   
                   <div className="mode-content">
                     <span className="mode-label">I AM A</span>
                     <h2>Buyer</h2>
                     <p>
                       Source authentic artisan products
                       from reliable networks.
                     </p>
                   </div>
   
                   <div className="mode-arrow">
                     <ArrowRight size={20} />
                   </div>
                 </button>
               </div>
   
               <div className="trust-row">
                 <div>
                   <ShieldCheck size={17} />
                   Built for artisans
                 </div>
   
                 <div>
                   <Mic size={17} />
                   Voice-first
                 </div>
   
                 <div>
                   <Handshake size={17} />
                   B2B focused
                 </div>
               </div>
             </section>
   
             <section className="feature-strip">
               <Feature
                 icon={<Camera size={20} />}
                 title="Photo → Catalog"
                 text="Create product listings in seconds."
               />
   
               <Feature
                 icon={<CircleDollarSign size={20} />}
                 title="Fair Pricing"
                 text="Build a transparent price range."
               />
   
               <Feature
                 icon={<TrendingUp size={20} />}
                 title="Market Matching"
                 text="Find buyers looking for your craft."
               />
   
               <Feature
                 icon={<Users size={20} />}
                 title="Cluster Orders"
                 text="Combine artisan capacity for large orders."
               />
             </section>
           </main>
         </div>
       );
     }
   
     if (mode === "buyer") {
       return <BuyerPreview onBack={() => setMode(null)} />;
     }
   
     if (captureMode) {
       return (
         <ProductCapture
           captureMode={captureMode}
           onBack={() => setCaptureMode(null)}
         />
       );
     }
   
     return (
       <ArtisanDashboard
         onBack={() => setMode(null)}
         onCapture={setCaptureMode}
         onBuyer={() => setMode("buyer")}
       />
     );
   }
   
   /* =========================================================
      SHARED COMPONENTS
   ========================================================= */
   
   function Brand() {
     return (
       <div className="brand">
         <div className="brand-mark">
           <Sparkles size={20} />
         </div>
   
         <div>
           <div className="brand-name">KarigarLink AI</div>
           <div className="brand-tagline">
             From Craft to Contract.
           </div>
         </div>
       </div>
     );
   }
   
   function Feature({ icon, title, text }) {
     return (
       <div className="feature-item">
         <div className="feature-icon">{icon}</div>
   
         <div>
           <strong>{title}</strong>
           <span>{text}</span>
         </div>
       </div>
     );
   }
   
   function Stat({ icon, label, value, change }) {
     return (
       <div className="stat-card">
         <div className="stat-icon">{icon}</div>
   
         <div>
           <span>{label}</span>
           <strong>{value}</strong>
           <small>{change}</small>
         </div>
       </div>
     );
   }
   
   /* =========================================================
      ARTISAN DASHBOARD
   ========================================================= */
   
   function ArtisanDashboard({ onBack, onCapture, onBuyer }) {
     const [catalogProducts, setCatalogProducts] = useState([]);
     const [catalogLoading, setCatalogLoading] = useState(true);
     const [catalogError, setCatalogError] = useState("");
  
     useEffect(() => {
       let cancelled = false;
       const loadCatalog = async () => {
         try {
           setCatalogLoading(true);
           setCatalogError("");
           const response = await fetch(`${API_BASE}/api/products`);
           const data = await response.json();
           if (!response.ok) {
             throw new Error(typeof data.detail === "string" ? data.detail : "Could not load saved products.");
           }
           if (!cancelled) setCatalogProducts(Array.isArray(data) ? data : []);
         } catch (err) {
           if (!cancelled) setCatalogError(err.message || "Could not connect to the product catalog API.");
         } finally {
           if (!cancelled) setCatalogLoading(false);
         }
       };
       loadCatalog();
       return () => { cancelled = true; };
     }, []);
  
     return (
       <div className="app dashboard-app">
         <header className="dashboard-header">
           <Brand />
   
           <button className="back-button" onClick={onBack}>
             Switch Mode
           </button>
         </header>
   
         <main className="dashboard">
           <section className="dashboard-heading">
             <div>
               <span className="eyebrow">ARTISAN MODE</span>
               <h1>Good morning, Sita 👋</h1>
               <p>Your craft business at a glance.</p>
             </div>
   
             <div className="location">
               <MapPin size={17} />
               Madhya Pradesh, India
             </div>
           </section>
   
           <p style={{ color: "#64748b", fontSize: 12, marginTop: -12, marginBottom: 14 }}>
             Illustrative dashboard figures only — not live sales, buyer demand, or verified network data.
           </p>
           <section className="stats-grid">
             <Stat
               icon={<CircleDollarSign />}
               label="Sample sales"
               value="₹24,800"
               change="+18.4%"
             />
   
             <Stat
               icon={<Package />}
               label="Demo products"
               value="7"
               change="2 ready"
             />
   
             <Stat
               icon={<TrendingUp />}
               label="Demo opportunities"
               value="4"
               change="New today"
             />
   
             <Stat
               icon={<Users />}
               label="Sample network"
               value="28"
               change="Artisans"
             />
           </section>
   
           <section className="action-section">
             <div className="section-heading">
               <div>
                 <span className="eyebrow">CREATE</span>
                 <h2>Bring a new product to market</h2>
               </div>
             </div>
   
             <div className="action-grid">
               <button
                 className="action-card primary-action"
                 onClick={() => onCapture("photo")}
               >
                 <div className="action-card-icon">
                   <Camera size={25} />
                 </div>
   
                 <div>
                   <h3>Take a photo</h3>
                   <p>
                     AI identifies your craft and creates
                     the product catalog.
                   </p>
                 </div>
   
                 <ChevronRight size={20} />
               </button>
   
               <button
                 className="action-card"
                 onClick={() => onCapture("voice")}
               >
                 <div className="action-card-icon">
                   <Mic size={25} />
                 </div>
   
                 <div>
                   <h3>Describe by voice</h3>
                   <p>
                     Tell us about your product in your
                     own language.
                   </p>
                 </div>
   
                 <ChevronRight size={20} />
               </button>
             </div>
           </section>
   
           <section style={{ ...pricingCard, marginTop: 28 }}>
             <div className="section-heading" style={{ marginBottom: 18 }}>
               <div>
                 <span className="eyebrow">PERSISTENT CATALOG · SQLITE</span>
                 <h2>Saved products</h2>
                 <p style={{ color: "#64748b", marginTop: 7 }}>Products saved through this app are retrieved from your backend database.</p>
               </div>
               <button className="view-all" type="button" onClick={async () => {
                 try {
                   setCatalogLoading(true);
                   setCatalogError("");
                   const response = await fetch(`${API_BASE}/api/products`);
                   const data = await response.json();
                   if (!response.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Could not refresh saved products.");
                   setCatalogProducts(Array.isArray(data) ? data : []);
                 } catch (err) {
                   setCatalogError(err.message || "Could not refresh saved products.");
                 } finally {
                   setCatalogLoading(false);
                 }
               }}>Refresh <RotateCcw size={15} /></button>
             </div>
             {catalogLoading ? <p style={{ color: "#64748b" }}>Loading saved products…</p> : null}
             {catalogError ? <div className="capture-error" role="alert">{catalogError}</div> : null}
             {!catalogLoading && !catalogError && catalogProducts.length === 0 ? (
               <p style={{ color: "#64748b" }}>No products saved yet. Analyze a product, calculate its price, and save it to your catalog.</p>
             ) : null}
             {catalogProducts.map((item) => (
               <div key={item.id} style={{ border: "1px solid #e2e8f0", borderRadius: 14, padding: 17, marginTop: 12 }}>
                 <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
                   <div>
                     <strong style={{ color: "#0f172a" }}>{item.product_name}</strong>
                     <p style={{ color: "#64748b", margin: "6px 0 0", fontSize: 13 }}>{item.artisan_name} · {item.category} · {item.craft_type}</p>
                     <p style={{ color: "#64748b", margin: "5px 0 0", fontSize: 13 }}>{item.materials?.join(", ") || "Materials not listed"} · {item.location} · Capacity: {item.monthly_capacity}/month</p>
                   </div>
                   <div style={{ textAlign: "right" }}>
                     <strong style={{ color: "#15803d" }}>{rupees(item.wholesale_price)} / unit</strong>
                     <p style={{ color: "#94a3b8", fontSize: 12, margin: "5px 0 0" }}>Catalog ID: {item.id}</p>
                   </div>
                 </div>
               </div>
             ))}
             <p style={{ color: "#94a3b8", fontSize: 12, lineHeight: 1.6, marginTop: 16 }}>Catalog entries are user-entered demo records unless independently verified. Saved capacity and prices are not live inventory or buyer commitments.</p>
           </section>
  
           <section className="opportunities">
             <div className="section-heading">
               <div>
                 <span className="eyebrow">BUYER WORKSPACE</span>
                 <h2>Explore buyer requirements</h2>
                 <p style={{ color: "#64748b", marginTop: 7 }}>
                   Submit a sample buyer requirement and test rule-based artisan matching and cluster fulfilment.
                 </p>
               </div>
               <button className="view-all" type="button" onClick={onBuyer}>
                 Open buyer workspace <ArrowRight size={16} />
               </button>
             </div>
           </section>
         </main>
       </div>
     );
   }
   
   /* =========================================================
      PRODUCT CAPTURE
   ========================================================= */
   
   function ProductCapture({ captureMode, onBack }) {
     const [photo, setPhoto] = useState(null);
     const [recording, setRecording] = useState(false);
     const [audioUrl, setAudioUrl] = useState(null);
     const [audioBlob, setAudioBlob] = useState(null);
     const [audioMimeType, setAudioMimeType] =
       useState("audio/webm");
     const [recordingSeconds, setRecordingSeconds] =
       useState(0);
   
     const [error, setError] = useState("");
     const [analyzing, setAnalyzing] = useState(false);
     const [aiResult, setAiResult] = useState(null);
     const [transcript, setTranscript] = useState("");
     const [screen, setScreen] = useState("capture");
   
     const mediaRecorderRef = useRef(null);
     const audioChunksRef = useRef([]);
     const timerRef = useRef(null);
   
     const photoUrlRef = useRef(null);
     const audioUrlRef = useRef(null);
   
     useEffect(() => {
       return () => {
         if (timerRef.current) {
           clearInterval(timerRef.current);
         }
   
         const recorder = mediaRecorderRef.current;
   
         if (recorder) {
           if (recorder.state === "recording") {
             recorder.stop();
           }
   
           recorder.stream
             ?.getTracks()
             .forEach((track) => track.stop());
         }
   
         if (photoUrlRef.current) {
           URL.revokeObjectURL(photoUrlRef.current);
         }
   
         if (audioUrlRef.current) {
           URL.revokeObjectURL(audioUrlRef.current);
         }
       };
     }, []);
   
     /* PHOTO */
   
     const handlePhoto = (event) => {
       const file = event.target.files?.[0];
   
       if (!file) return;
   
       if (!file.type.startsWith("image/")) {
         setError("Please choose an image file.");
         return;
       }
   
       if (photoUrlRef.current) {
         URL.revokeObjectURL(photoUrlRef.current);
       }
   
       const url = URL.createObjectURL(file);
       photoUrlRef.current = url;
   
       setPhoto({
         file,
         url,
         name: file.name,
       });
   
       setAiResult(null);
       setTranscript("");
       setError("");
     };
   
     const removePhoto = () => {
       if (photoUrlRef.current) {
         URL.revokeObjectURL(photoUrlRef.current);
         photoUrlRef.current = null;
       }
   
       setPhoto(null);
       setAiResult(null);
       setTranscript("");
     };
   
     /* RECORDING */
   
     const startRecording = async () => {
       try {
         setError("");
   
         if (
           !navigator.mediaDevices?.getUserMedia ||
           typeof MediaRecorder === "undefined"
         ) {
           setError(
             "Your browser does not support microphone recording."
           );
           return;
         }
   
         const stream =
           await navigator.mediaDevices.getUserMedia({
             audio: true,
           });
   
         const supportedTypes = [
           "audio/webm;codecs=opus",
           "audio/webm",
           "audio/ogg;codecs=opus",
         ];
   
         const supportedType = supportedTypes.find((type) =>
           MediaRecorder.isTypeSupported(type)
         );
   
         const recorder = supportedType
           ? new MediaRecorder(stream, {
               mimeType: supportedType,
             })
           : new MediaRecorder(stream);
   
         mediaRecorderRef.current = recorder;
         audioChunksRef.current = [];
   
         if (audioUrlRef.current) {
           URL.revokeObjectURL(audioUrlRef.current);
           audioUrlRef.current = null;
         }
   
         setAudioUrl(null);
         setAudioBlob(null);
         setAiResult(null);
         setTranscript("");
   
         recorder.ondataavailable = (event) => {
           if (event.data.size > 0) {
             audioChunksRef.current.push(event.data);
           }
         };
   
         recorder.onstop = () => {
           const mimeType =
             recorder.mimeType || "audio/webm";
   
           const blob = new Blob(
             audioChunksRef.current,
             { type: mimeType }
           );
   
           if (blob.size > 0) {
             const url = URL.createObjectURL(blob);
   
             audioUrlRef.current = url;
             setAudioBlob(blob);
             setAudioMimeType(mimeType);
             setAudioUrl(url);
           }
   
           stream
             .getTracks()
             .forEach((track) => track.stop());
         };
   
         recorder.start();
   
         setRecording(true);
         setRecordingSeconds(0);
   
         timerRef.current = setInterval(() => {
           setRecordingSeconds((seconds) => seconds + 1);
         }, 1000);
       } catch (err) {
         console.error("MICROPHONE ERROR:", err);
   
         setError(
           "Microphone access was blocked. Please allow microphone permission."
         );
       }
     };
   
     const stopRecording = () => {
       const recorder = mediaRecorderRef.current;
   
       if (recorder?.state === "recording") {
         recorder.stop();
       }
   
       setRecording(false);
   
       if (timerRef.current) {
         clearInterval(timerRef.current);
         timerRef.current = null;
       }
     };
   
     const deleteRecording = () => {
       if (audioUrlRef.current) {
         URL.revokeObjectURL(audioUrlRef.current);
         audioUrlRef.current = null;
       }
   
       setAudioUrl(null);
       setAudioBlob(null);
       setRecordingSeconds(0);
       setTranscript("");
       setAiResult(null);
     };
   
     const resetCapture = () => {
       if (recording) {
         stopRecording();
       }
   
       removePhoto();
       deleteRecording();
   
       setError("");
       setAiResult(null);
       setTranscript("");
       setScreen("capture");
     };
   
     const formatTime = (seconds) => {
       const minutes = Math.floor(seconds / 60);
       const remaining = seconds % 60;
   
       return `${String(minutes).padStart(2, "0")}:${String(
         remaining
       ).padStart(2, "0")}`;
     };
   
     /* AI ANALYSIS */
   
     const handleAnalyze = async () => {
       if (!photo?.file) {
         setError(
           "Please add a product photo before analyzing."
         );
         return;
       }
   
       try {
         setAnalyzing(true);
         setError("");
         setAiResult(null);
   
         const formData = new FormData();
   
         formData.append("image", photo.file);
   
         if (audioBlob) {
           const extension = audioMimeType.includes("ogg")
             ? "ogg"
             : "webm";
   
           formData.append(
             "audio",
             audioBlob,
             `artisan-voice.${extension}`
           );
         }
   
         const response = await fetch(
           `${API_BASE}/api/analyze-product`,
           {
             method: "POST",
             body: formData,
           }
         );
   
         const result = await response.json();
   
         if (!response.ok) {
           throw new Error(
             typeof result.detail === "string"
               ? result.detail
               : "AI analysis failed."
           );
         }
   
         setTranscript(result.transcript || "");
         setAiResult(result.data);
       } catch (err) {
         console.error("AI ANALYSIS ERROR:", err);
   
         setError(
           err.message ||
             "Something went wrong while analyzing the product."
         );
       } finally {
         setAnalyzing(false);
       }
     };
   
     /* FAIR PRICING SCREEN */
   
     if (screen === "pricing" && aiResult) {
       return (
         <FairPricing
           product={aiResult}
           onBack={() => setScreen("capture")}
         />
       );
     }
   
     /* CAPTURE UI */
   
     return (
       <div className="app dashboard-app">
         <header className="dashboard-header">
           <Brand />
   
           <button className="back-button" onClick={onBack}>
             <ArrowLeft size={16} />
             Back
           </button>
         </header>
   
         <main className="dashboard capture-page">
           <section className="capture-heading">
             <div>
               <span className="eyebrow">
                 AI PRODUCT CAPTURE
               </span>
   
               <h1>
                 {captureMode === "photo"
                   ? "Show us your craft."
                   : "Tell us about your craft."}
               </h1>
   
               <p>
                 Start with what you already have.
                 KarigarLink AI will turn it into
                 structured product information.
               </p>
             </div>
   
             <div className="capture-step">
               <span>01</span>
               <small>CAPTURE</small>
             </div>
           </section>
   
           <div className="capture-layout">
             {/* PHOTO */}
   
             <section className="capture-card">
               <div className="capture-card-header">
                 <div className="capture-card-title">
                   <div className="capture-icon">
                     <Camera size={21} />
                   </div>
   
                   <div>
                     <strong>Product photo</strong>
                     <span>
                       Clear photos help AI understand your craft.
                     </span>
                   </div>
                 </div>
   
                 {photo && (
                   <button
                     className="icon-button"
                     onClick={removePhoto}
                     aria-label="Remove photo"
                   >
                     <X size={17} />
                   </button>
                 )}
               </div>
   
               {photo ? (
                 <div className="photo-preview">
                   <img
                     src={photo.url}
                     alt="Selected product"
                   />
   
                   <div className="photo-success">
                     <CheckCircle2 size={17} />
                     <span>
                       Photo ready for AI analysis
                     </span>
                   </div>
                 </div>
               ) : (
                 <label className="upload-zone">
                   <input
                     type="file"
                     accept="image/*"
                     capture="environment"
                     onChange={handlePhoto}
                   />
   
                   <div className="upload-icon">
                     <Upload size={25} />
                   </div>
   
                   <strong>
                     {captureMode === "photo"
                       ? "Upload or take a photo"
                       : "Add a product photo"}
                   </strong>
   
                   <span>
                     JPG, PNG or WEBP
                     <br />
                     Tap to choose from your device
                   </span>
                 </label>
               )}
             </section>
   
             {/* VOICE */}
   
             <section className="capture-card">
               <div className="capture-card-header">
                 <div className="capture-card-title">
                   <div className="capture-icon">
                     <Mic size={21} />
                   </div>
   
                   <div>
                     <strong>Voice description</strong>
                     <span>
                       Speak naturally in Hindi or your
                       preferred language.
                     </span>
                   </div>
                 </div>
   
                 {audioUrl && !recording && (
                   <button
                     className="icon-button"
                     onClick={deleteRecording}
                     aria-label="Delete recording"
                   >
                     <Trash2 size={17} />
                   </button>
                 )}
               </div>
   
               <div className="voice-area">
                 {recording ? (
                   <>
                     <div className="recording-indicator">
                       <span className="recording-dot" />
                       Recording
                     </div>
   
                     <div className="recording-time">
                       {formatTime(recordingSeconds)}
                     </div>
   
                     <div className="recording-bars">
                       {Array.from({ length: 8 }).map(
                         (_, index) => (
                           <span key={index} />
                         )
                       )}
                     </div>
   
                     <button
                       className="record-button recording"
                       onClick={stopRecording}
                       aria-label="Stop recording"
                     >
                       <Square
                         size={21}
                         fill="currentColor"
                       />
                     </button>
   
                     <span className="recording-help">
                       Tap to stop recording
                     </span>
                   </>
                 ) : audioUrl ? (
                   <>
                     <div className="voice-complete">
                       <div className="voice-complete-icon">
                         <CheckCircle2 size={25} />
                       </div>
   
                       <div>
                         <strong>
                           Voice description ready
                         </strong>
   
                         <span>
                           Your actual recording will be
                           transcribed by AI.
                         </span>
                       </div>
                     </div>
   
                     <audio
                       className="audio-player"
                       controls
                       src={audioUrl}
                     />
   
                     <button
                       className="record-again-button"
                       onClick={startRecording}
                     >
                       <RotateCcw size={16} />
                       Record again
                     </button>
                   </>
                 ) : (
                   <>
                     <div className="voice-mic-circle">
                       <Mic size={29} />
                     </div>
   
                     <strong>
                       Describe your product
                     </strong>
   
                     <span>
                       For example: “This is a bamboo
                       basket I make by hand. It takes
                       about two days to make.”
                     </span>
   
                     <button
                       className="record-button"
                       onClick={startRecording}
                       aria-label="Start recording"
                     >
                       <Mic size={23} />
                     </button>
   
                     <span className="recording-help">
                       Tap to start recording
                     </span>
                   </>
                 )}
               </div>
             </section>
           </div>
   
           {error && (
             <div className="capture-error" role="alert">
               <ShieldCheck size={17} />
               {error}
             </div>
           )}
   
           {/* AI RESULT */}
   
           {aiResult && (
             <section
               className="ai-result-card"
               style={{
                 textAlign: "left",
                 width: "100%",
                 boxSizing: "border-box",
               }}
             >
               <div
                 className="ai-result-header"
                 style={{
                   display: "flex",
                   alignItems: "center",
                   justifyContent: "space-between",
                   gap: 20,
                   textAlign: "left",
                   flexWrap: "wrap",
                 }}
               >
                 <div
                   style={{
                     display: "flex",
                     alignItems: "center",
                     gap: 14,
                   }}
                 >
                   <div className="ai-preview-icon">
                     <Sparkles size={20} />
                   </div>
   
                   <div>
                     <span className="eyebrow">
                       AI CATALOG READY
                     </span>
   
                     <h2
                       style={{
                         textAlign: "left",
                         marginBottom: 4,
                       }}
                     >
                       {aiResult.product_name}
                     </h2>
                   </div>
                 </div>
   
                 <div
                   style={{
                     padding: "8px 12px",
                     borderRadius: 999,
                     background:
                       "rgba(34,197,94,0.10)",
                     color: "#15803d",
                     fontSize: 12,
                     fontWeight: 700,
                   }}
                 >
                   AI GENERATED
                 </div>
               </div>
   
               <div
                 className="ai-result-grid"
                 style={{
                   textAlign: "left",
                   alignItems: "stretch",
                 }}
               >
                 <div>
                   <span>Category</span>
                   <strong>
                     {aiResult.category}
                   </strong>
                 </div>
   
                 <div>
                   <span>Craft type</span>
                   <strong>
                     {aiResult.craft_type}
                   </strong>
                 </div>
   
                 <div>
                   <span>Production time</span>
                   <strong>
                     {aiResult.estimated_production_time}
                   </strong>
                 </div>
   
                 <div>
                   <span>Materials</span>
                   <strong>
                     {aiResult.materials?.length
                       ? aiResult.materials.join(", ")
                       : "Not provided"}
                   </strong>
                 </div>
               </div>
   
               <div className="ai-result-description">
                 <span>PRODUCT DESCRIPTION</span>
   
                 <p style={{ lineHeight: 1.7 }}>
                   {aiResult.description}
                 </p>
               </div>
   
               {transcript && (
                 <div
                   style={{
                     marginTop: 18,
                     padding: 16,
                     borderRadius: 14,
                     background:
                       "rgba(15,23,42,0.035)",
                     border:
                       "1px solid rgba(15,23,42,0.08)",
                   }}
                 >
                   <div
                     style={{
                       display: "flex",
                       alignItems: "center",
                       gap: 8,
                       marginBottom: 8,
                       fontSize: 12,
                       fontWeight: 800,
                       letterSpacing: "0.08em",
                       color: "#64748b",
                     }}
                   >
                     <Mic size={14} />
                     ARTISAN VOICE TRANSCRIPT
                   </div>
   
                   <p
                     style={{
                       margin: 0,
                       lineHeight: 1.65,
                       color: "#334155",
                     }}
                   >
                     “{transcript}”
                   </p>
                 </div>
               )}
   
               {aiResult.key_features?.length > 0 && (
                 <div className="ai-result-description">
                   <span>KEY FEATURES</span>
   
                   <ul style={{ paddingLeft: 22 }}>
                     {aiResult.key_features.map(
                       (feature, index) => (
                         <li
                           key={index}
                           style={{
                             marginBottom: 8,
                           }}
                         >
                           {feature}
                         </li>
                       )
                     )}
                   </ul>
                 </div>
               )}
   
               {aiResult.target_buyers?.length > 0 && (
                 <div className="ai-result-description">
                   <span>
                     POTENTIAL B2B BUYERS
                   </span>
   
                   <div
                     className="buyer-tags"
                     style={{
                       justifyContent: "flex-start",
                     }}
                   >
                     {aiResult.target_buyers.map(
                       (buyer, index) => (
                         <span key={index}>
                           {buyer}
                         </span>
                       )
                     )}
                   </div>
                 </div>
               )}
   
               {aiResult.missing_information?.length >
                 0 && (
                 <div className="missing-info">
                   <strong>
                     INFORMATION STILL NEEDED
                   </strong>
   
                   <p
                     style={{
                       marginTop: 6,
                       marginBottom: 12,
                       color: "#64748b",
                     }}
                   >
                     Confirm these details before
                     publishing the product to buyers.
                   </p>
   
                   <ul style={{ paddingLeft: 22 }}>
                     {aiResult.missing_information.map(
                       (item, index) => (
                         <li
                           key={index}
                           style={{
                             marginBottom: 8,
                           }}
                         >
                           {item}
                         </li>
                       )
                     )}
                   </ul>
                 </div>
               )}
   
               <div
                 style={{
                   marginTop: 24,
                   paddingTop: 20,
                   borderTop:
                     "1px solid rgba(15,23,42,0.08)",
                   display: "flex",
                   justifyContent: "flex-end",
                 }}
               >
                 <button
                   className="continue-action"
                   onClick={() =>
                     setScreen("pricing")
                   }
                 >
                   Continue to Fair Pricing
                   <ArrowRight size={18} />
                 </button>
               </div>
             </section>
           )}
   
           {!aiResult && (
             <section className="ai-preview-strip">
               <div className="ai-preview-icon">
                 <Sparkles size={20} />
               </div>
   
               <div>
                 <strong>
                   What happens next?
                 </strong>
   
                 <span>
                   AI will identify the craft,
                   understand your voice description,
                   generate a market-ready description
                   and ask only for missing information.
                 </span>
               </div>
   
               <Bot size={22} />
             </section>
           )}
   
           <div className="capture-footer">
             <button
               className="secondary-action"
               onClick={resetCapture}
               disabled={analyzing}
             >
               <RotateCcw size={17} />
               Start over
             </button>
   
             <button
               className="continue-action"
               disabled={
                 !photo?.file ||
                 analyzing ||
                 recording
               }
               onClick={handleAnalyze}
             >
               {analyzing
                 ? "Building catalog..."
                 : "Analyze with AI"}
   
               <ArrowRight size={18} />
             </button>
           </div>
         </main>
       </div>
     );
   }
   
   /* =========================================================
      FAIR PRICING ASSISTANT
   ========================================================= */
   
   const pricingCard = {
     background: "#ffffff",
     border: "1px solid #e2e8f0",
     borderRadius: 20,
     padding: 24,
     boxShadow:
       "0 8px 30px rgba(15,23,42,0.035)",
   };
   
   const pricingLabel = {
     display: "block",
     color: "#475569",
     fontSize: 13,
     fontWeight: 700,
     marginBottom: 9,
   };
   
   const pricingInput = {
     display: "block",
     width: "100%",
     boxSizing: "border-box",
     padding: "13px 14px",
     border: "1px solid #cbd5e1",
     borderRadius: 11,
     fontSize: 16,
     color: "#0f172a",
     background: "#ffffff",
     outlineColor: "#16a34a",
   };
   
   function PricingField({
     label,
     name,
     value,
     onChange,
     hint,
     step = "0.01",
   }) {
     return (
       <label style={{ display: "block" }}>
         <span style={pricingLabel}>
           {label}
         </span>
   
         <input
           style={pricingInput}
           type="number"
           min="0"
           step={step}
           name={name}
           value={value}
           onChange={(event) =>
             onChange(name, event.target.value)
           }
           placeholder="0"
           required
         />
   
         {hint && (
           <span
             style={{
               display: "block",
               marginTop: 7,
               color: "#64748b",
               fontSize: 12,
               lineHeight: 1.5,
             }}
           >
             {hint}
           </span>
         )}
       </label>
     );
   }
   
   function PricingResultRow({
     label,
     value,
     strong = false,
   }) {
     return (
       <div
         style={{
           display: "flex",
           justifyContent: "space-between",
           alignItems: "center",
           gap: 16,
           padding: "12px 0",
           borderBottom:
             "1px solid #e2e8f0",
         }}
       >
         <span
           style={{
             color: strong
               ? "#0f172a"
               : "#64748b",
             fontSize: 14,
             fontWeight: strong ? 700 : 500,
           }}
         >
           {label}
         </span>
   
         <strong
           style={{
             color: "#0f172a",
             fontSize: strong ? 19 : 15,
             whiteSpace: "nowrap",
           }}
         >
           {rupees(value)}
         </strong>
       </div>
     );
   }
   
   function FairPricing({ product, onBack }) {
     const [form, setForm] = useState({
       material_cost: "",
       labor_hours: "",
       hourly_rate: "",
       packaging_cost: "0",
       overhead_cost: "0",
       profit_margin: "25",
       wholesale_discount: "10",
     });
   
     const [calculating, setCalculating] =
       useState(false);
   
     const [result, setResult] =
       useState(null);
   
     const [error, setError] =
       useState("");
     const [catalogForm, setCatalogForm] = useState({
       artisan_name: "",
       location: "",
       monthly_capacity: "",
     });
     const [savingProduct, setSavingProduct] = useState(false);
     const [saveMessage, setSaveMessage] = useState("");
     const [saveError, setSaveError] = useState("");
  
     const updateCatalogField = (name, value) => {
       setCatalogForm((previous) => ({ ...previous, [name]: value }));
       setSaveMessage("");
       setSaveError("");
     };
  
     const handleSaveProduct = async (event) => {
       event.preventDefault();
       if (!result) {
         setSaveError("Calculate fair pricing before saving this product.");
         return;
       }
       const capacity = Number(catalogForm.monthly_capacity);
       if (!catalogForm.artisan_name.trim() || !catalogForm.location.trim() || catalogForm.monthly_capacity.trim() === "" || !Number.isInteger(capacity) || capacity < 0) {
         setSaveError("Enter the artisan name, location, and a valid non-negative monthly capacity.");
         return;
       }
       const payload = {
         artisan_name: catalogForm.artisan_name.trim(),
         product_name: product.product_name,
         category: product.category,
         craft_type: product.craft_type,
         materials: Array.isArray(product.materials) ? product.materials : [],
         description: product.description || "",
         wholesale_price: Number(result.suggested_wholesale_price),
         location: catalogForm.location.trim(),
         monthly_capacity: capacity,
       };
       try {
         setSavingProduct(true);
         setSaveError("");
         setSaveMessage("");
         const response = await fetch(`${API_BASE}/api/products`, {
           method: "POST",
           headers: { "Content-Type": "application/json" },
           body: JSON.stringify(payload),
         });
         const data = await response.json();
         if (!response.ok) {
           throw new Error(typeof data.detail === "string" ? data.detail : "The backend could not save this product.");
         }
         setSaveMessage(`Saved successfully to the persistent catalog (Product ID: ${data.id}).`);
       } catch (err) {
         setSaveError(err.message || "Could not save the product. Check that the backend is running.");
       } finally {
         setSavingProduct(false);
       }
     };
   
     const updateField = (name, value) => {
       setForm((previous) => ({
         ...previous,
         [name]: value,
       }));
   
       setResult(null);
       setError("");
     };
   
     const handleCalculate = async (event) => {
       event.preventDefault();
   
       const values = Object.fromEntries(
         Object.entries(form).map(
           ([key, value]) => [
             key,
             Number(value),
           ]
         )
       );
   
       if (
         Object.values(form).some(
           (value) => value.trim() === ""
         )
       ) {
         setError(
           "Please complete all cost fields. Enter 0 where a cost does not apply."
         );
         return;
       }
   
       if (
         Object.values(values).some(
           (value) =>
             !Number.isFinite(value) ||
             value < 0
         )
       ) {
         setError(
           "Please enter valid, non-negative numbers."
         );
         return;
       }
   
       if (values.profit_margin >= 100) {
         setError(
           "Profit margin must be below 100%."
         );
         return;
       }
   
       if (
         values.wholesale_discount > 100
       ) {
         setError(
           "Wholesale discount cannot exceed 100%."
         );
         return;
       }
   
       try {
         setCalculating(true);
         setError("");
         setResult(null);
   
         const response = await fetch(
           `${API_BASE}/api/fair-price`,
           {
             method: "POST",
             headers: {
               "Content-Type":
                 "application/json",
             },
             body: JSON.stringify(values),
           }
         );
   
         const data = await response.json();
   
         if (!response.ok) {
           const detail = data.detail;
   
           throw new Error(
             typeof detail === "string"
               ? detail
               : "Please check your pricing inputs."
           );
         }
   
         setResult(data);
       } catch (err) {
         console.error(
           "FAIR PRICING ERROR:",
           err
         );
   
         setError(
           err.message ||
             "Unable to calculate pricing. Check that your backend is running."
         );
       } finally {
         setCalculating(false);
       }
     };
   
     return (
       <div className="app dashboard-app">
         <header className="dashboard-header">
           <Brand />
   
           <button
             className="back-button"
             onClick={onBack}
           >
             <ArrowLeft size={16} />
             Back to catalog
           </button>
         </header>
   
         <main className="dashboard capture-page">
           <section className="capture-heading">
             <div>
               <span className="eyebrow">
                 FAIR PRICING ASSISTANT
               </span>
   
               <h1>
                 Know your costs.
                 <br />
                 Price with confidence.
               </h1>
   
               <p>
                 Calculate a transparent selling
                 price using your actual production
                 costs and desired profit margin.
               </p>
             </div>
   
             <div className="capture-step">
               <span>02</span>
               <small>PRICING</small>
             </div>
           </section>
   
           {/* PRODUCT SUMMARY */}
   
           <section
             style={{
               ...pricingCard,
               marginBottom: 24,
               display: "flex",
               alignItems: "center",
               gap: 16,
             }}
           >
             <div
               style={{
                 width: 52,
                 height: 52,
                 flexShrink: 0,
                 borderRadius: 15,
                 display: "grid",
                 placeItems: "center",
                 background: "#dcfce7",
                 color: "#15803d",
               }}
             >
               <Package size={25} />
             </div>
   
             <div>
               <span className="eyebrow">
                 YOUR PRODUCT
               </span>
   
               <h2
                 style={{
                   margin: "6px 0",
                   fontSize: 20,
                   color: "#0f172a",
                 }}
               >
                 {product.product_name}
               </h2>
   
               <p
                 style={{
                   margin: 0,
                   color: "#64748b",
                   fontSize: 14,
                 }}
               >
                 {product.category}
                 {" • "}
                 {product.craft_type}
               </p>
             </div>
           </section>
   
           {/* COST FORM */}
   
           <form
             onSubmit={handleCalculate}
             style={pricingCard}
           >
             <div
               style={{
                 marginBottom: 25,
               }}
             >
               <span className="eyebrow">
                 PRODUCTION COSTS
               </span>
   
               <h2
                 style={{
                   fontSize: 23,
                   margin: "8px 0",
                   color: "#0f172a",
                 }}
               >
                 What does one unit cost?
               </h2>
   
               <p
                 style={{
                   color: "#64748b",
                   margin: 0,
                   lineHeight: 1.6,
                 }}
               >
                 Enter the costs for making one
                 finished product. Use your own
                 figures rather than AI estimates.
               </p>
             </div>
   
             <div
               style={{
                 display: "grid",
                 gridTemplateColumns:
                   "repeat(auto-fit, minmax(min(100%, 230px), 1fr))",
                 gap: 22,
               }}
             >
               <PricingField
                 label="Material cost (₹)"
                 name="material_cost"
                 value={form.material_cost}
                 onChange={updateField}
                 hint="Bamboo, wood, paint, fabric or other materials."
               />
   
               <PricingField
                 label="Labor hours per unit"
                 name="labor_hours"
                 value={form.labor_hours}
                 onChange={updateField}
                 hint="Time required to make one product."
               />
   
               <PricingField
                 label="Hourly labor rate (₹)"
                 name="hourly_rate"
                 value={form.hourly_rate}
                 onChange={updateField}
                 hint="Include a fair payment for your own work."
               />
   
               <PricingField
                 label="Packaging cost (₹)"
                 name="packaging_cost"
                 value={form.packaging_cost}
                 onChange={updateField}
                 hint="Boxes, wrapping and labels."
               />
   
               <PricingField
                 label="Overhead per unit (₹)"
                 name="overhead_cost"
                 value={form.overhead_cost}
                 onChange={updateField}
                 hint="Electricity, tools, rent and other allocated costs."
               />
             </div>
   
             <div
               style={{
                 borderTop:
                   "1px solid #e2e8f0",
                 margin: "28px 0",
               }}
             />
   
             <div style={{ marginBottom: 22 }}>
               <span className="eyebrow">
                 SELLING STRATEGY
               </span>
   
               <h2
                 style={{
                   fontSize: 23,
                   margin: "8px 0",
                   color: "#0f172a",
                 }}
               >
                 Set your target margin
               </h2>
   
               <p
                 style={{
                   color: "#64748b",
                   margin: 0,
                   lineHeight: 1.6,
                 }}
               >
                 Adjust the profit margin and
                 optional wholesale discount.
                 The wholesale price is calculated
                 after applying the discount.
               </p>
             </div>
   
             <div
               style={{
                 display: "grid",
                 gridTemplateColumns:
                   "repeat(auto-fit, minmax(min(100%, 230px), 1fr))",
                 gap: 22,
               }}
             >
               <PricingField
                 label="Target profit margin (%)"
                 name="profit_margin"
                 value={form.profit_margin}
                 onChange={updateField}
                 hint="Must be below 100%. Default: 25%."
               />
   
               <PricingField
                 label="Wholesale discount (%)"
                 name="wholesale_discount"
                 value={form.wholesale_discount}
                 onChange={updateField}
                 hint="Discount applied to the suggested selling price."
               />
             </div>
   
             {error && (
               <div
                 className="capture-error"
                 role="alert"
                 style={{
                   marginTop: 24,
                 }}
               >
                 <ShieldCheck size={18} />
                 {error}
               </div>
             )}
   
             <div
               style={{
                 marginTop: 30,
                 display: "flex",
                 justifyContent: "flex-end",
               }}
             >
               <button
                 type="submit"
                 className="continue-action"
                 disabled={calculating}
               >
                 {calculating
                   ? "Calculating..."
                   : "Calculate Fair Price"}
   
                 <ArrowRight size={18} />
               </button>
             </div>
           </form>
   
           {/* CALCULATED RESULTS */}
   
           {result && (
             <section
               style={{
                 ...pricingCard,
                 marginTop: 24,
               }}
               aria-live="polite"
             >
               <div
                 style={{
                   display: "flex",
                   alignItems: "center",
                   gap: 13,
                   marginBottom: 25,
                 }}
               >
                 <div
                   style={{
                     width: 48,
                     height: 48,
                     borderRadius: 14,
                     background: "#dcfce7",
                     color: "#15803d",
                     display: "grid",
                     placeItems: "center",
                   }}
                 >
                   <CheckCircle2 size={25} />
                 </div>
   
                 <div>
                   <span className="eyebrow">
                     CALCULATION COMPLETE
                   </span>
   
                   <h2
                     style={{
                       margin: "5px 0 0",
                       fontSize: 23,
                       color: "#0f172a",
                     }}
                   >
                     Your pricing breakdown
                   </h2>
                 </div>
               </div>
   
               <div
                 style={{
                   display: "grid",
                   gridTemplateColumns:
                     "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
                   gap: 15,
                   marginBottom: 28,
                 }}
               >
                 <div
                   style={{
                     background: "#f8fafc",
                     borderRadius: 16,
                     padding: 20,
                     border:
                       "1px solid #e2e8f0",
                   }}
                 >
                   <span
                     style={{
                       color: "#64748b",
                       fontSize: 13,
                     }}
                   >
                     Production cost
                   </span>
   
                   <h3
                     style={{
                       fontSize: 27,
                       margin: "10px 0 0",
                       color: "#0f172a",
                     }}
                   >
                     {rupees(
                       result.production_cost
                     )}
                   </h3>
                 </div>
   
                 <div
                   style={{
                     background: "#f0fdf4",
                     borderRadius: 16,
                     padding: 20,
                     border:
                       "1px solid #bbf7d0",
                   }}
                 >
                   <span
                     style={{
                       color: "#166534",
                       fontSize: 13,
                     }}
                   >
                     Suggested selling price
                   </span>
   
                   <h3
                     style={{
                       fontSize: 27,
                       margin: "10px 0 0",
                       color: "#15803d",
                     }}
                   >
                     {rupees(
                       result.suggested_selling_price
                     )}
                   </h3>
                 </div>
   
                 <div
                   style={{
                     background: "#eff6ff",
                     borderRadius: 16,
                     padding: 20,
                     border:
                       "1px solid #bfdbfe",
                   }}
                 >
                   <span
                     style={{
                       color: "#1d4ed8",
                       fontSize: 13,
                     }}
                   >
                     Suggested wholesale price
                   </span>
   
                   <h3
                     style={{
                       fontSize: 27,
                       margin: "10px 0 0",
                       color: "#1d4ed8",
                     }}
                   >
                     {rupees(
                       result.suggested_wholesale_price
                     )}
                   </h3>
                 </div>
               </div>
   
               <div
                 style={{
                   maxWidth: 650,
                 }}
               >
                 <h3
                   style={{
                     color: "#0f172a",
                     fontSize: 18,
                     marginBottom: 14,
                   }}
                 >
                   Cost breakdown
                 </h3>
   
                 <PricingResultRow
                   label="Materials"
                   value={
                     result.breakdown.materials
                   }
                 />
   
                 <PricingResultRow
                   label="Labor"
                   value={
                     result.breakdown.labor
                   }
                 />
   
                 <PricingResultRow
                   label="Packaging"
                   value={
                     result.breakdown.packaging
                   }
                 />
   
                 <PricingResultRow
                   label="Overhead"
                   value={
                     result.breakdown.overhead
                   }
                 />
   
                 <PricingResultRow
                   label="Total production cost"
                   value={
                     result.production_cost
                   }
                   strong
                 />
   
                 <PricingResultRow
                   label="Wholesale profit per unit"
                   value={
                     result.wholesale_profit
                   }
                   strong
                 />
               </div>
   
               <div
                 style={{
                   marginTop: 25,
                   padding: 18,
                   borderRadius: 14,
                   background:
                     result.wholesale_profitable
                       ? "#f0fdf4"
                       : "#fff7ed",
                   border: result.wholesale_profitable
                     ? "1px solid #bbf7d0"
                     : "1px solid #fed7aa",
                   color:
                     result.wholesale_profitable
                       ? "#166534"
                       : "#9a3412",
                 }}
               >
                 <strong>
                   {result.wholesale_profitable
                     ? "Wholesale price covers your production costs"
                     : "Warning: Wholesale price is below production cost"}
                 </strong>
   
                 <p
                   style={{
                     margin: "8px 0 0",
                     lineHeight: 1.6,
                     fontSize: 14,
                   }}
                 >
                   {result.wholesale_profitable
                     ? `Your estimated wholesale profit is ${rupees(
                         result.wholesale_profit
                       )} per unit, before any excluded costs.`
                     : `Your estimated loss is ${rupees(
                         Math.abs(
                           result.wholesale_profit
                         )
                       )} per unit. Reduce the discount or review your selling price.`}
                 </p>
               </div>
   
               <p
                 style={{
                   marginTop: 22,
                   color: "#64748b",
                   fontSize: 13,
                   lineHeight: 1.7,
                 }}
               >
                 {result.note}
               </p>
  
               <form onSubmit={handleSaveProduct} style={{ marginTop: 28, padding: 22, borderRadius: 16, background: "#f8fafc", border: "1px solid #e2e8f0" }}>
                 <span className="eyebrow">SAVE TO PERSISTENT CATALOG</span>
                 <h3 style={{ color: "#0f172a", margin: "8px 0" }}>Complete the listing details</h3>
                 <p style={{ color: "#64748b", fontSize: 13, lineHeight: 1.6, marginTop: 0 }}>The product details come from your AI catalog. Confirm the artisan information and monthly capacity. The saved unit price will be the calculated wholesale price of {rupees(result.suggested_wholesale_price)}.</p>
                 <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: 16 }}>
                   <label style={{ display: "block" }}>
                     <span style={pricingLabel}>Artisan name</span>
                     <input style={pricingInput} value={catalogForm.artisan_name} onChange={(event) => updateCatalogField("artisan_name", event.target.value)} placeholder="Enter artisan name" maxLength={150} required />
                   </label>
                   <label style={{ display: "block" }}>
                     <span style={pricingLabel}>Location</span>
                     <input style={pricingInput} value={catalogForm.location} onChange={(event) => updateCatalogField("location", event.target.value)} placeholder="City or district" maxLength={150} required />
                   </label>
                   <label style={{ display: "block" }}>
                     <span style={pricingLabel}>Monthly production capacity (units)</span>
                     <input style={pricingInput} type="number" min="0" step="1" value={catalogForm.monthly_capacity} onChange={(event) => updateCatalogField("monthly_capacity", event.target.value)} placeholder="Enter confirmed capacity" required />
                   </label>
                 </div>
                 {saveError && <div className="capture-error" role="alert" style={{ marginTop: 18 }}>{saveError}</div>}
                 {saveMessage && <div role="status" style={{ marginTop: 18, padding: 14, borderRadius: 12, background: "#f0fdf4", color: "#166534", border: "1px solid #bbf7d0" }}><strong>{saveMessage}</strong><p style={{ margin: "6px 0 0", fontSize: 13 }}>Return to the artisan dashboard to see this saved entry in the catalog list.</p></div>}
                 <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 20 }}>
                   <button className="continue-action" type="submit" disabled={savingProduct}>
                     {savingProduct ? "Saving product…" : saveMessage ? "Save another catalog entry" : "Save Product to Catalog"} <CheckCircle2 size={18} />
                   </button>
                 </div>
               </form>
   
               <div
                 style={{
                   marginTop: 24,
                   display: "flex",
                   justifyContent: "flex-end",
                 }}
               >
                 <button
                   className="secondary-action"
                   onClick={onBack}
                 >
                   <ArrowLeft size={17} />
                   Back to product catalog
                 </button>
               </div>
             </section>
           )}
         </main>
       </div>
     );
   }
   
   /* =========================================================
      BUYER MODE
   ========================================================= */
   
   const SAMPLE_ARTISAN = {
     product_name: "Hand-Painted Decorative Tray with Fish Motifs",
     category: "Home Decor",
     craft_type: "Hand Painting",
     materials: ["Bamboo", "Paint"],
     wholesale_price: 660,
     location: "Bhopal",
     monthly_capacity: 40,
   };
   
   const SAMPLE_CLUSTER_ARTISANS = [
     { artisan_id: "A001", artisan_name: "Sita", product_name: SAMPLE_ARTISAN.product_name,
       category: "Home Decor", materials: ["Bamboo", "Paint"], wholesale_price: 660,
       location: "Bhopal", available_capacity: 40 },
     { artisan_id: "A002", artisan_name: "Meera", product_name: "Painted Bamboo Tray",
       category: "Home Decor", materials: ["Bamboo", "Paint"], wholesale_price: 650,
       location: "Bhopal", available_capacity: 35 },
     { artisan_id: "A003", artisan_name: "Ravi", product_name: "Decorative Bamboo Tray",
       category: "Home Decor", materials: ["Bamboo"], wholesale_price: 680,
       location: "Indore", available_capacity: 25 },
   ];
   
   const rfqCard = {
     background: "#ffffff",
     border: "1px solid #e2e8f0",
     borderRadius: 20,
     padding: 24,
     boxShadow: "0 8px 30px rgba(15,23,42,0.035)",
   };
   
   function BuyerPreview({ onBack }) {
     const [showForm, setShowForm] = useState(false);
     const [form, setForm] = useState({
       product_required: "Hand Painted Decorative Tray",
       category: "Home Decor",
       preferred_materials: "Bamboo",
       maximum_unit_price: "700",
       delivery_location: "Bhopal",
       quantity: "100",
     });
     const [matching, setMatching] = useState(false);
     const [result, setResult] = useState(null);
     const [error, setError] = useState("");
     const [clusterLoading, setClusterLoading] = useState(false);
     const [clusterResult, setClusterResult] = useState(null);
     const [clusterError, setClusterError] = useState("");
   
     const update = (field, value) => {
       setForm((previous) => ({ ...previous, [field]: value }));
       setResult(null);
       setError("");
       setClusterResult(null);
       setClusterError("");
     };
   
     const handleMatch = async (event) => {
       event.preventDefault();
       const materials = form.preferred_materials
         .split(",")
         .map((material) => material.trim())
         .filter(Boolean);
       const price = Number(form.maximum_unit_price);
       const quantity = Number(form.quantity);
   
       if (
         !form.product_required.trim() ||
         !form.category.trim() ||
         !form.delivery_location.trim() ||
         materials.length === 0 ||
         form.maximum_unit_price.trim() === "" ||
         !Number.isFinite(price) || price < 0 ||
         !Number.isInteger(quantity) || quantity < 1
       ) {
         setError("Complete all fields. Enter a valid budget and a whole-number quantity of at least 1.");
         return;
       }
   
       setMatching(true);
       setResult(null);
       setError("");
       setClusterResult(null);
       setClusterError("");
       try {
         const response = await fetch(`${API_BASE}/api/match-buyer`, {
           method: "POST",
           headers: { "Content-Type": "application/json" },
           body: JSON.stringify({
             artisan: SAMPLE_ARTISAN,
             buyer: {
               product_required: form.product_required.trim(),
               category: form.category.trim(),
               preferred_materials: materials,
               maximum_unit_price: price,
               delivery_location: form.delivery_location.trim(),
               quantity,
             },
           }),
         });
         const data = await response.json();
         if (!response.ok) {
           throw new Error(typeof data.detail === "string" ? data.detail : "Matching failed. Check your RFQ inputs.");
         }
         setResult(data);
       } catch (err) {
         setError(err.message || "Cannot connect to the matching backend. Check that FastAPI is running.");
       } finally {
         setMatching(false);
       }
     };
   
     const handleCluster = async () => {
       setClusterLoading(true);
       setClusterResult(null);
       setClusterError("");
       try {
         const buyer = {
           product_required: form.product_required.trim(),
           category: form.category.trim(),
           preferred_materials: form.preferred_materials.split(",").map((m) => m.trim()).filter(Boolean),
           maximum_unit_price: Number(form.maximum_unit_price),
           delivery_location: form.delivery_location.trim(),
           quantity: Number(form.quantity),
         };
         const response = await fetch(`${API_BASE}/api/cluster-fulfilment`, {
           method: "POST",
           headers: { "Content-Type": "application/json" },
           body: JSON.stringify({ buyer, artisans: SAMPLE_CLUSTER_ARTISANS }),
         });
         const data = await response.json();
         if (!response.ok) {
           throw new Error(typeof data.detail === "string" ? data.detail : "Cluster allocation failed. Check your RFQ.");
         }
         setClusterResult(data);
       } catch (err) {
         setClusterError(err.message || "Cannot connect to Cluster Fulfilment. Check your backend.");
       } finally {
         setClusterLoading(false);
       }
     };
   
     const fields = [
       { name: "product_required", label: "Product required", hint: "Describe the product you want to source." },
       { name: "category", label: "Category", hint: "Example: Home Decor" },
       { name: "preferred_materials", label: "Preferred materials", hint: "Comma-separated, e.g. Bamboo, Paint" },
       { name: "maximum_unit_price", label: "Maximum unit price (₹)", hint: "Your budget per unit", type: "number", min: "0", step: "0.01" },
       { name: "delivery_location", label: "Delivery location", hint: "Example: Bhopal" },
       { name: "quantity", label: "Required quantity", hint: "Number of units", type: "number", min: "1", step: "1" },
     ];
   
     const scoreRows = result ? [
       ["Craft/category", result.breakdown.craft_category, 30],
       ["Materials", result.breakdown.materials, 25],
       ["Price", result.breakdown.price, 20],
       ["Location", result.breakdown.location, 15],
       ["Capacity", result.breakdown.capacity, 10],
     ] : [];
   
     return (
       <div className="app dashboard-app">
         <header className="dashboard-header">
           <Brand />
           <button className="back-button" onClick={onBack}>
             <ArrowLeft size={16} /> Switch Mode
           </button>
         </header>
         <main className="dashboard capture-page">
           <section className="capture-heading">
             <div>
               <span className="eyebrow">BUYER MODE · RFQ MATCHING</span>
               <h1>Find the right craft suppliers.</h1>
               <p>Describe what you need and compare it against an artisan's catalog, price and capacity.</p>
             </div>
             <div className="capture-step"><span>03</span><small>MATCHING</small></div>
           </section>
   
           <section className="buyer-hero-card">
             <div className="buyer-icon"><Handshake size={32} /></div>
             <div>
               <span className="eyebrow">B2B SOURCING</span>
               <h2>What are you looking to source?</h2>
               <p>Submit a request for quotation (RFQ) and get an explainable, rule-based match against a sample artisan product.</p>
             </div>
             <button className="buyer-action" onClick={() => setShowForm((value) => !value)}>
               {showForm ? "Hide RFQ" : "Create RFQ"} <ArrowRight size={18} />
             </button>
           </section>
   
           <section style={{ ...rfqCard, marginTop: 24, background: "#f8fafc" }}>
             <span className="eyebrow">SAMPLE ARTISAN · DEMO DATA</span>
             <h2 style={{ margin: "8px 0", color: "#0f172a", fontSize: 20 }}>{SAMPLE_ARTISAN.product_name}</h2>
             <p style={{ color: "#475569", margin: 0, lineHeight: 1.7 }}>
               {SAMPLE_ARTISAN.category} · {SAMPLE_ARTISAN.craft_type} · {SAMPLE_ARTISAN.materials.join(", ")}
               <br />Wholesale: {rupees(SAMPLE_ARTISAN.wholesale_price)} / unit · {SAMPLE_ARTISAN.location} · Capacity: {SAMPLE_ARTISAN.monthly_capacity} units/month
             </p>
             <p style={{ color: "#64748b", fontSize: 12, marginBottom: 0 }}>
               This is a demonstration listing, not a verified live artisan or inventory record.
             </p>
           </section>
   
           {showForm && (
             <form onSubmit={handleMatch} style={{ ...rfqCard, marginTop: 24 }}>
               <span className="eyebrow">CREATE BUYER RFQ</span>
               <h2 style={{ margin: "8px 0 20px", color: "#0f172a" }}>Your sourcing requirement</h2>
               <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 230px), 1fr))", gap: 20 }}>
                 {fields.map((field) => (
                   <label key={field.name} style={{ display: "block" }}>
                     <span style={pricingLabel}>{field.label}</span>
                     <input
                       style={pricingInput}
                       type={field.type || "text"}
                       min={field.min}
                       step={field.step}
                       required
                       value={form[field.name]}
                       onChange={(event) => update(field.name, event.target.value)}
                     />
                     <span style={{ color: "#64748b", display: "block", marginTop: 7, fontSize: 12 }}>{field.hint}</span>
                   </label>
                 ))}
               </div>
               {error && <div className="capture-error" role="alert" style={{ marginTop: 22 }}>{error}</div>}
               <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 26 }}>
                 <button className="continue-action" type="submit" disabled={matching}>
                   {matching ? "Finding match..." : "Find Matching Artisan"} <ArrowRight size={18} />
                 </button>
               </div>
             </form>
           )}
   
           {result && (
             <section style={{ ...rfqCard, marginTop: 24 }} aria-live="polite">
               <span className="eyebrow">MATCHING COMPLETE · LIVE API RESULT</span>
               <h2 style={{ margin: "8px 0 16px", color: "#0f172a" }}>Your matching result</h2>
               <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 16, padding: 22, marginBottom: 20 }}>
                 <span style={{ color: "#166534", fontWeight: 700 }}>Rule-based match score</span>
                 <h3 style={{ fontSize: 38, color: "#15803d", margin: "8px 0" }}>{result.match_score} / {result.score_out_of}</h3>
                 <p style={{ margin: 0, color: "#166534" }}>{result.artisan_product}</p>
               </div>
               <h3 style={{ color: "#0f172a" }}>Why this product matched</h3>
               {scoreRows.map(([label, points, maximum]) => (
                 <div key={label} style={{ marginBottom: 16 }}>
                   <div style={{ display: "flex", justifyContent: "space-between", gap: 12, fontSize: 14, marginBottom: 7 }}>
                     <span>{label}</span><strong>{points} / {maximum}</strong>
                   </div>
                   <div style={{ height: 9, borderRadius: 10, background: "#e2e8f0", overflow: "hidden" }}>
                     <div style={{ width: `${Math.min(100, Math.max(0, (points / maximum) * 100))}%`, height: "100%", borderRadius: 10, background: "#16a34a" }} />
                   </div>
                 </div>
               ))}
               <div style={{ padding: 18, borderRadius: 14, background: result.checks.can_fulfil_alone ? "#f0fdf4" : "#fff7ed", border: result.checks.can_fulfil_alone ? "1px solid #bbf7d0" : "1px solid #fed7aa", marginTop: 24 }}>
                 <strong style={{ color: result.checks.can_fulfil_alone ? "#166534" : "#9a3412" }}>
                   {result.checks.can_fulfil_alone ? "Artisan capacity meets the requested quantity" : `Capacity shortfall: ${result.checks.capacity_shortfall} units`}
                 </strong>
                 <p style={{ marginBottom: 0, color: "#475569", lineHeight: 1.6 }}>
                   Budget: {result.checks.within_budget ? "within budget" : "above budget"} · Location: {result.checks.same_location ? "exact match" : "different location"}
                   {!result.checks.can_fulfil_alone && ". You can calculate a sample supplier-cluster allocation below."}
                 </p>
               </div>
               <p style={{ color: "#64748b", fontSize: 12, lineHeight: 1.6, marginTop: 20 }}>{result.note}</p>
               <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: 22, marginTop: 24 }}>
                 <span className="eyebrow">PHASE 4 · CLUSTER FULFILMENT</span>
                 <h3 style={{ color: "#0f172a", margin: "8px 0" }}>Can multiple artisans fulfil this RFQ?</h3>
                 <p style={{ color: "#64748b", lineHeight: 1.6 }}>
                   Calculate an allocation using three clearly labeled demo artisans. The backend checks category,
                   materials, price and capacity, then prioritizes local suppliers and lower prices.
                 </p>
                 <button className="continue-action" type="button" onClick={handleCluster} disabled={clusterLoading}>
                   {clusterLoading ? "Calculating allocation..." : "Calculate Cluster Allocation"} <ArrowRight size={18} />
                 </button>
                 {clusterError && <div className="capture-error" role="alert" style={{ marginTop: 18 }}>{clusterError}</div>}
               </div>
             </section>
           )}
   
           {clusterResult && (
             <section style={{ ...rfqCard, marginTop: 24 }} aria-live="polite">
               <span className="eyebrow">CLUSTER FULFILMENT · LIVE API RESULT</span>
               <h2 style={{ color: "#0f172a", margin: "8px 0 18px" }}>Your proposed supplier allocation</h2>
               <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 190px), 1fr))", gap: 14 }}>
                 {[
                   ["Allocated", `${clusterResult.allocated_quantity} / ${clusterResult.requested_quantity} units`],
                   ["Unfulfilled", `${clusterResult.unfulfilled_quantity} units`],
                   ["Artisans selected", clusterResult.artisans_selected],
                   ["Estimated product cost", rupees(clusterResult.estimated_product_cost)],
                 ].map(([label, value]) => (
                   <div key={label} style={{ padding: 18, borderRadius: 14, background: "#f0fdf4", border: "1px solid #bbf7d0" }}>
                     <span style={{ display: "block", color: "#475569", fontSize: 13 }}>{label}</span>
                     <strong style={{ display: "block", color: "#166534", fontSize: 23, marginTop: 8 }}>{value}</strong>
                   </div>
                 ))}
               </div>
               <h3 style={{ color: "#0f172a", marginTop: 26 }}>Proposed allocations</h3>
               {clusterResult.allocations.map((item) => (
                 <div key={item.artisan_id} style={{ border: "1px solid #e2e8f0", borderRadius: 14, padding: 17, marginBottom: 12 }}>
                   <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                     <div>
                       <strong style={{ color: "#0f172a" }}>{item.artisan_name} · {item.location}</strong>
                       <p style={{ color: "#64748b", margin: "6px 0 0", fontSize: 13 }}>{item.product_name}</p>
                     </div>
                     <div style={{ textAlign: "right" }}>
                       <strong style={{ color: "#15803d" }}>{item.allocated_units} units</strong>
                       <p style={{ color: "#64748b", margin: "6px 0 0", fontSize: 13 }}>
                         {rupees(item.unit_price)} / unit · {rupees(item.subtotal)}
                       </p>
                     </div>
                   </div>
                   <div style={{ height: 9, borderRadius: 10, background: "#e2e8f0", marginTop: 14, overflow: "hidden" }}>
                     <div style={{ width: `${Math.min(100, (item.allocated_units / clusterResult.requested_quantity) * 100)}%`, height: "100%", background: "#16a34a" }} />
                   </div>
                 </div>
               ))}
               {clusterResult.excluded_artisans.length > 0 && (
                 <div style={{ padding: 16, borderRadius: 14, background: "#fff7ed", marginTop: 18 }}>
                   <strong>Excluded sample artisans</strong>
                   {clusterResult.excluded_artisans.map((item) => (
                     <p key={item.artisan_id}>{item.artisan_name}: {item.reasons.join(", ")}</p>
                   ))}
                 </div>
               )}
               <div style={{ padding: 16, borderRadius: 14, marginTop: 18, background: clusterResult.fully_allocated ? "#f0fdf4" : "#fff7ed" }}>
                 <strong style={{ color: clusterResult.fully_allocated ? "#166534" : "#9a3412" }}>
                   {clusterResult.fully_allocated ? "Requested quantity fully allocated in this simulation" : `${clusterResult.unfulfilled_quantity} units remain unallocated`}
                 </strong>
               </div>
               <p style={{ color: "#64748b", fontSize: 12, lineHeight: 1.7, marginTop: 18 }}>{clusterResult.note}</p>
               <p style={{ color: "#64748b", fontSize: 12 }}>
                 Demo suppliers only. This is not a confirmed order or a live supplier network.
                 Freight, delivery dates and product-specification compatibility require separate checks.
               </p>
             </section>
           )}
         </main>
       </div>
     );
   }
   
   export default App;