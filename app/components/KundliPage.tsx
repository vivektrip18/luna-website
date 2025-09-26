import React, { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { generateKundli, downloadKundliPdf } from "../api";

// Accept profile_id via props or location state
const KundliPage: React.FC<{ profile_id?: string }> = ({ profile_id }) => {
	const [kundliHtml, setKundliHtml] = useState<string>("");
	const [error, setError] = useState<string>("");
	const [loading, setLoading] = useState<boolean>(false);
	const [generated, setGenerated] = useState<boolean>(false);

	// Get autoGenerate flag and profile_id from location state using React Router
	const location = useLocation();
	const autoGenerate = location.state?.autoGenerate;
	const effectiveProfileId = profile_id || location.state?.profile_id;

	const handleGenerate = async () => {
		const pid = effectiveProfileId;
		if (!pid) {
			setError("No profile ID provided.");
			return;
		}
		setLoading(true);
		setError("");
		setKundliHtml("");
		try {
			const data = await generateKundli(pid);
			setKundliHtml(data.kundli_html || "");
			setGenerated(true);
		} catch (err: any) {
			setError(err.message);
			setKundliHtml("");
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		if (autoGenerate && effectiveProfileId && !generated) {
			// Only auto-generate once
			handleGenerate();
		}
		// eslint-disable-next-line
	}, [autoGenerate, profile_id, generated]);

	return (
		<div className="min-h-screen bg-gradient-to-br from-[#230735] to-[#11001C] p-4">
			<div className="max-w-4xl mx-auto bg-white/10 rounded-xl shadow-xl p-6 mt-8">
				<h2 className="text-2xl font-bold text-yellow-400 mb-4 text-center">Your Kundli</h2>
				{!generated && !loading && (
					<div className="text-center mb-6">
						<button
							onClick={handleGenerate}
							// disabled={loading || !effectiveProfileId}
							className="px-6 py-3 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-lg shadow-lg transition-all duration-300 disabled:opacity-50 cursor-pointer"
						>
							Generate Kundli
						</button>
					</div>
				)}
				{loading && <div className="text-center text-white">Generating...</div>}
				{error && <div className="text-center text-red-400 font-semibold mb-4">{error}</div>}
				{kundliHtml && (
					<>
						<div className="kundli-html" dangerouslySetInnerHTML={{ __html: kundliHtml }} />
						<div className="text-center mt-4">
							<button
								onClick={handleGenerate}
								disabled={loading || !effectiveProfileId}
								className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg shadow-lg transition-all duration-300"
							>
								Regenerate Kundli
							</button>
						</div>
					</>
				)}
				{!loading && !error && generated && !kundliHtml && (
					<div className="text-center text-gray-300">No kundli data available.</div>
				)}
			</div>
		</div>
	);
};

export default KundliPage;




























// import React, { useEffect, useState } from "react";

// // Extend window type for Razorpay callback
// declare global {
// 	interface Window {
// 		handleRazorpayPayment?: (response: any) => void;
// 	}
// }
// import { useLocation } from "react-router";
// import { generateKundli } from "../api";

// // Accept profile_id via props or location state

// const KundliPage: React.FC<{ profile_id?: string }> = ({ profile_id }) => {
// 	const [kundliHtml, setKundliHtml] = useState<string>("");
// 	const [error, setError] = useState<string>("");
// 	const [loading, setLoading] = useState<boolean>(false);
// 	const [generated, setGenerated] = useState<boolean>(false);
// 	const [paymentDone, setPaymentDone] = useState<boolean>(false);

// 	// Get autoGenerate flag and profile_id from location state using React Router
// 	const location = useLocation();
// 	const autoGenerate = location.state?.autoGenerate;
// 	const effectiveProfileId = profile_id || location.state?.profile_id;

// 	// Razorpay payment handler
// 	useEffect(() => {
// 		const form = document.getElementById("razorpay-form");
// 		if (!form || paymentDone) return;
// 		// Remove previous script if any
// 		const prevScript = document.getElementById("razorpay-script");
// 		if (prevScript) prevScript.remove();
// 		// Create the script
// 		const script = document.createElement("script");
// 		script.src = "https://checkout.razorpay.com/v1/payment-button.js";
// 		script.setAttribute("data-payment_button_id", "pl_RLPixya12mOIg5");
// 		script.async = true;
// 		script.id = "razorpay-script";
// 		form.appendChild(script);

// 		// Listen for Razorpay payment success
// 		window.handleRazorpayPayment = function (response: any) {
// 			if (response && response.razorpay_payment_id) {
// 				setPaymentDone(true);
// 				setError("");
// 			} else {
// 				setError("Payment failed or cancelled.");
// 			}
// 		};

// 		// Cleanup on unmount
// 		return () => {
// 			if (form.contains(script)) form.removeChild(script);
// 			delete window.handleRazorpayPayment;
// 		};
// 	}, [paymentDone]);

// 	// Only allow kundli generation after payment
// 	const handleGenerate = async () => {
// 		const pid = effectiveProfileId;
// 		if (!pid) {
// 			setError("No profile ID provided.");
// 			return;
// 		}
// 		if (!paymentDone) {
// 			setError("Please complete payment before generating Kundli.");
// 			return;
// 		}
// 		setLoading(true);
// 		setError("");
// 		setKundliHtml("");
// 		try {
// 			const data = await generateKundli(pid);
// 			setKundliHtml(data.kundli_html || "");
// 			setGenerated(true);
// 		} catch (err: any) {
// 			setError(err.message);
// 			setKundliHtml("");
// 		} finally {
// 			setLoading(false);
// 		}
// 	};

// 	useEffect(() => {
// 		if (autoGenerate && effectiveProfileId && !generated && paymentDone) {
// 			// Only auto-generate once, after payment
// 			handleGenerate();
// 		}
// 		// eslint-disable-next-line
// 	}, [autoGenerate, profile_id, generated, paymentDone]);

// 	return (
// 		<div className="min-h-screen bg-gradient-to-br from-[#230735] to-[#11001C] p-4">
// 			<div className="max-w-4xl mx-auto bg-white/10 rounded-xl shadow-xl p-6 mt-8">
// 				<h2 className="text-2xl font-bold text-yellow-400 mb-4 text-center">Your Kundli</h2>
// 				{!generated && !loading && !paymentDone && (
// 					<div className="text-center mb-6">
// 						<form id="razorpay-form">
// 							{/* Razorpay button script will be appended here */}
// 						</form>
// 						<div className="text-gray-300 mt-2">Please complete payment to generate your Kundli.</div>
// 					</div>
// 				)}
// 				{!generated && !loading && paymentDone && (
// 					<div className="text-center mb-6">
// 						<button
// 							onClick={handleGenerate}
// 							disabled={loading || !effectiveProfileId}
// 							className="px-6 py-3 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-lg shadow-lg transition-all duration-300 disabled:opacity-50"
// 						>
// 							Generate Kundli
// 						</button>
// 					</div>
// 				)}
// 				{loading && <div className="text-center text-white">Generating...</div>}
// 				{error && <div className="text-center text-red-400 font-semibold mb-4">{error}</div>}
// 				{kundliHtml && (
// 					<div className="kundli-html" dangerouslySetInnerHTML={{ __html: kundliHtml }} />
// 				)}
// 				{!loading && !error && generated && !kundliHtml && (
// 					<div className="text-center text-gray-300">No kundli data available.</div>
// 				)}
// 			</div>
// 		</div>
// 	);
// };

// export default KundliPage;
