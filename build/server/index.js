import { jsx, jsxs, Fragment } from "react/jsx-runtime";
import { PassThrough } from "node:stream";
import { createReadableStreamFromReadable } from "@react-router/node";
import { ServerRouter, UNSAFE_withComponentProps, Outlet, UNSAFE_withErrorBoundaryProps, isRouteErrorResponse, Meta, Links, ScrollRestoration, Scripts, useNavigate, useLocation } from "react-router";
import { isbot } from "isbot";
import { renderToPipeableStream } from "react-dom/server";
import { useState, useEffect } from "react";
import PhoneInput from "react-phone-number-input";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import fetch$1 from "node-fetch";
import { FiUser, FiCheck } from "react-icons/fi";
const streamTimeout = 5e3;
function handleRequest(request, responseStatusCode, responseHeaders, routerContext, loadContext) {
  return new Promise((resolve, reject) => {
    let shellRendered = false;
    let userAgent = request.headers.get("user-agent");
    let readyOption = userAgent && isbot(userAgent) || routerContext.isSpaMode ? "onAllReady" : "onShellReady";
    let timeoutId = setTimeout(
      () => abort(),
      streamTimeout + 1e3
    );
    const { pipe, abort } = renderToPipeableStream(
      /* @__PURE__ */ jsx(ServerRouter, { context: routerContext, url: request.url }),
      {
        [readyOption]() {
          shellRendered = true;
          const body = new PassThrough({
            final(callback) {
              clearTimeout(timeoutId);
              timeoutId = void 0;
              callback();
            }
          });
          const stream = createReadableStreamFromReadable(body);
          responseHeaders.set("Content-Type", "text/html");
          pipe(body);
          resolve(
            new Response(stream, {
              headers: responseHeaders,
              status: responseStatusCode
            })
          );
        },
        onShellError(error) {
          reject(error);
        },
        onError(error) {
          responseStatusCode = 500;
          if (shellRendered) {
            console.error(error);
          }
        }
      }
    );
  });
}
const entryServer = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: handleRequest,
  streamTimeout
}, Symbol.toStringTag, { value: "Module" }));
const links = () => [{
  rel: "preconnect",
  href: "https://fonts.googleapis.com"
}, {
  rel: "preconnect",
  href: "https://fonts.gstatic.com",
  crossOrigin: "anonymous"
}, {
  rel: "stylesheet",
  href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap"
}];
function Layout({
  children
}) {
  return /* @__PURE__ */ jsxs("html", {
    lang: "en",
    children: [/* @__PURE__ */ jsxs("head", {
      children: [/* @__PURE__ */ jsx("meta", {
        charSet: "utf-8"
      }), /* @__PURE__ */ jsx("meta", {
        name: "viewport",
        content: "width=device-width, initial-scale=1"
      }), /* @__PURE__ */ jsx(Meta, {}), /* @__PURE__ */ jsx(Links, {})]
    }), /* @__PURE__ */ jsxs("body", {
      children: [children, /* @__PURE__ */ jsx(ScrollRestoration, {}), /* @__PURE__ */ jsx(Scripts, {})]
    })]
  });
}
const root = UNSAFE_withComponentProps(function App() {
  return /* @__PURE__ */ jsx(Outlet, {});
});
const ErrorBoundary = UNSAFE_withErrorBoundaryProps(function ErrorBoundary2({
  error
}) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack;
  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details = error.status === 404 ? "The requested page could not be found." : error.statusText || details;
  }
  return /* @__PURE__ */ jsxs("main", {
    className: "pt-16 p-4 container mx-auto",
    children: [/* @__PURE__ */ jsx("h1", {
      children: message
    }), /* @__PURE__ */ jsx("p", {
      children: details
    }), stack]
  });
});
const route0 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  ErrorBoundary,
  Layout,
  default: root,
  links
}, Symbol.toStringTag, { value: "Module" }));
const LOCAL_API_URL = "http://localhost:8000";
async function createProfile(profile) {
  const API_URL = `${LOCAL_API_URL}/profiles/`;
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(profile)
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || "Failed to create profile");
  }
  return data;
}
async function requestOtp(mobile) {
  const API_URL = `${LOCAL_API_URL}/authentication/request-otp`;
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ mobile })
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || "Failed to request OTP");
  }
  return data;
}
async function verifyOtp(mobile, otp) {
  const API_URL = `${LOCAL_API_URL}/authentication/verify-otp`;
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ mobile, otp })
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || "Failed to verify OTP");
  }
  return data;
}
async function generateKundli(profile_id) {
  const API_URL = `${LOCAL_API_URL}
/kundli/generate/${profile_id}`;
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    }
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || "Failed to generate kundli");
  }
  return data;
}
async function getLocations() {
  const API_URL = `${LOCAL_API_URL}/profiles/locations`;
  const res = await fetch(API_URL);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || "Failed to fetch locations");
  }
  return data.locations || [];
}
const HoroscopeForm = () => {
  const navigate = useNavigate();
  const phoneInputCustomStyles2 = `
    .PhoneInputCountrySelect {
      background-color: #230735 !important;
      color: #fff !important;
    }
    .PhoneInputCountrySelect option {
      background-color: #230735 !important;
      color: #fff !important;
    }
  `;
  const [form, setForm] = useState({
    fullName: "",
    gender: "",
    dob: "",
    pob: "",
    pobId: "",
    tob: "",
    phone: "",
    mobile: "",
    email: "",
    tobPeriod: "AM"
    // AM/PM period
  });
  const [locations, setLocations] = useState([]);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [locationSearch, setLocationSearch] = useState("");
  const [locationDisplay, setLocationDisplay] = useState("");
  useEffect(() => {
    setLocationLoading(true);
    getLocations().then((locs) => {
      setLocations(locs);
      setLocationError("");
    }).catch(() => {
      setLocationError("Failed to load locations");
    }).finally(() => setLocationLoading(false));
  }, []);
  const [errors, setErrors] = useState({
    fullName: "",
    gender: "",
    dob: "",
    pob: "",
    tob: "",
    phone: "",
    mobile: "",
    email: ""
  });
  const [apiStatus, setApiStatus] = useState({});
  const [loading, setLoading] = useState(false);
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
  };
  const handlePhoneChange = (value) => {
    setForm({ ...form, mobile: value || "" });
    if (errors.mobile) {
      setErrors({ ...errors, mobile: "" });
    }
  };
  const handleSubmit = () => {
    setLoading(true);
    let newErrors = {
      fullName: "",
      gender: "",
      dob: "",
      pob: "",
      tob: "",
      phone: "",
      mobile: "",
      email: ""
    };
    if (!form.fullName) newErrors.fullName = "Full Name is required.";
    if (!form.gender) newErrors.gender = "Gender is required.";
    if (!form.dob) newErrors.dob = "Date of Birth is required.";
    if (!form.pobId) newErrors.pob = "Place of Birth is required.";
    if (!form.tob) newErrors.tob = "Time of Birth is required.";
    if (!form.mobile) newErrors.mobile = "Mobile number is required.";
    if (!form.email) newErrors.email = "Email is required.";
    else if (!/\S+@\S+\.\S+/.test(form.email)) newErrors.email = "Invalid email format.";
    setErrors(newErrors);
    if (Object.values(newErrors).every((error) => error === "")) {
      let birth_datetime = "";
      if (form.dob && form.tob) {
        birth_datetime = `${form.dob}T${form.tob}:00`;
      }
      let gender = form.gender.toUpperCase();
      if (!["MALE", "FEMALE", "OTHER"].includes(gender)) {
        gender = "OTHER";
      }
      const selectedLocation = locations.find((loc) => String(loc.id) === String(form.pobId));
      let birth_place = "";
      let birth_location_id = 104;
      if (selectedLocation) {
        birth_place = `${selectedLocation.city}, ${selectedLocation.province}, ${selectedLocation.country}`;
        birth_location_id = selectedLocation.id;
      }
      const payload = {
        name: form.fullName,
        gender,
        birth_datetime,
        birth_place,
        birth_location_id,
        mobile_no: form.mobile,
        email: form.email
      };
      createProfile(payload).then((data) => {
        setApiStatus({ success: data.message });
        setForm({
          fullName: "",
          gender: "",
          dob: "",
          pob: "",
          pobId: "",
          tob: "",
          phone: "",
          mobile: "",
          email: "",
          tobPeriod: "AM"
        });
        if (data.profile_id) {
          navigate(`/kundli`, { state: { profile_id: data.profile_id } });
        }
      }).catch((err) => {
        setApiStatus({ error: err.message });
      }).finally(() => setLoading(false));
    }
  };
  const zodiacImages = [
    { src: "Karka.png", name: "Karka (Cancer)" },
    { src: "Kumbha.png", name: "Kumbha (Aquarius)" },
    { src: "Makar.png", name: "Makar (Capricorn)" },
    { src: "Sinh.png", name: "Sinh (Leo)" },
    { src: "Tula1.png", name: "Tula (Libra)" },
    { src: "Vrishabha.png", name: "Vrishabha (Taurus)" },
    { src: "Vrishchika.png", name: "Vrishchika (Scorpio)" },
    { src: "Dhan.png", name: "Dhanus (Sagittarius)" }
  ];
  return /* @__PURE__ */ jsxs("div", { className: "min-h-screen relative overflow-hidden", children: [
    /* @__PURE__ */ jsx("style", { children: phoneInputCustomStyles2 }),
    /* @__PURE__ */ jsx(
      "div",
      {
        className: "absolute inset-0",
        style: {
          background: "linear-gradient(135deg, #230735 0%, #11001C 100%)"
        }
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "absolute inset-0 overflow-hidden pointer-events-none", children: [
      [...Array(30)].map((_, i) => /* @__PURE__ */ jsx(
        "div",
        {
          className: "absolute animate-pulse",
          style: {
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 3}s`,
            animationDuration: `${3 + Math.random() * 2}s`
          },
          children: /* @__PURE__ */ jsx("div", { className: "w-1 h-1 bg-white rounded-full shadow-lg shadow-white/30" })
        },
        i
      )),
      [...Array(10)].map((_, i) => /* @__PURE__ */ jsx(
        "div",
        {
          className: "absolute animate-pulse",
          style: {
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 4}s`,
            animationDuration: `${4 + Math.random() * 3}s`
          },
          children: /* @__PURE__ */ jsx("div", { className: "w-2 h-2 bg-white rounded-full shadow-lg shadow-white/40" })
        },
        `large-${i}`
      ))
    ] }),
    /* @__PURE__ */ jsx("div", { className: "relative z-10 min-h-screen flex items-center justify-center p-4", children: /* @__PURE__ */ jsxs("div", { className: "w-full max-w-7xl mx-auto", children: [
      /* @__PURE__ */ jsxs("div", { className: "text-center mb-8", children: [
        /* @__PURE__ */ jsx("p", { className: "text-lg text-gray-300 font-light tracking-wide", children: "Discover the cosmic wisdom written in the stars" }),
        /* @__PURE__ */ jsx("div", { className: "w-24 h-0.5 bg-gradient-to-r from-white to-gray-300 mx-auto mt-3 rounded-full" })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid lg:grid-cols-2 md:grid-cols-1 gap-8 items-center", children: [
        /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
          /* @__PURE__ */ jsxs("div", { className: "text-center lg:text-left", children: [
            /* @__PURE__ */ jsx("h2", { className: "text-2xl font-bold text-yellow-400 mb-4", children: "Sacred Zodiac Signs" }),
            /* @__PURE__ */ jsx("p", { className: "text-gray-300 text-base leading-relaxed", children: "Each zodiac sign carries ancient wisdom and celestial energy that influences your life's journey." })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-3", children: zodiacImages.map((zodiac, idx) => /* @__PURE__ */ jsxs(
            "div",
            {
              className: "group relative transform hover:scale-105 transition-all duration-300 cursor-pointer",
              style: { animationDelay: `${idx * 0.1}s` },
              children: [
                /* @__PURE__ */ jsxs(
                  "div",
                  {
                    className: "relative overflow-hidden rounded-xl backdrop-blur-sm border border-white/20 shadow-xl hover:shadow-white/10",
                    style: {
                      background: "linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)"
                    },
                    children: [
                      /* @__PURE__ */ jsx("div", { className: "aspect-square p-2", children: /* @__PURE__ */ jsx(
                        "img",
                        {
                          src: `/${zodiac.src}`,
                          alt: zodiac.name,
                          className: "w-full h-full object-contain filter drop-shadow-lg group-hover:drop-shadow-2xl transition-all duration-300"
                        }
                      ) }),
                      /* @__PURE__ */ jsx("div", { className: "absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-end p-2", children: /* @__PURE__ */ jsx("span", { className: "text-white text-xs font-semibold", children: zodiac.name }) })
                    ]
                  }
                ),
                /* @__PURE__ */ jsx("div", { className: "absolute inset-0 rounded-xl bg-gradient-to-br from-white/20 to-white/10 opacity-0 group-hover:opacity-100 transition-all duration-300 -z-10 blur-lg" })
              ]
            },
            zodiac.src
          )) })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "lg:pl-6", children: /* @__PURE__ */ jsx("div", { className: "relative max-w-md mx-auto", children: /* @__PURE__ */ jsxs(
          "div",
          {
            className: "relative backdrop-blur-xl rounded-2xl border border-white/20 shadow-xl overflow-hidden",
            style: {
              background: "linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.05) 100%)"
            },
            children: [
              /* @__PURE__ */ jsx("div", { className: "absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-white/10 to-transparent rounded-full blur-xl" }),
              /* @__PURE__ */ jsx("div", { className: "absolute bottom-0 left-0 w-16 h-16 bg-gradient-to-tr from-white/10 to-transparent rounded-full blur-lg" }),
              /* @__PURE__ */ jsxs("div", { className: "relative z-10 p-6", children: [
                /* @__PURE__ */ jsxs("div", { className: "text-center mb-6", children: [
                  /* @__PURE__ */ jsx("h3", { className: "text-2xl font-bold text-yellow-400 mb-1", children: "In Depth Horoscope" }),
                  /* @__PURE__ */ jsx("p", { className: "text-gray-300 text-sm", children: "Enter your birth details for cosmic insights" })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
                  /* @__PURE__ */ jsxs("div", { className: "space-y-1", children: [
                    /* @__PURE__ */ jsx("label", { className: "block text-white font-medium text-xs tracking-wide", children: /* @__PURE__ */ jsx("span", { className: "text-yellow-400", children: "Full Name" }) }),
                    /* @__PURE__ */ jsx(
                      "input",
                      {
                        type: "text",
                        name: "fullName",
                        value: form.fullName,
                        onChange: handleChange,
                        placeholder: "Enter your full name",
                        className: "w-full px-3 py-2.5 rounded-lg bg-black/40 backdrop-blur-sm text-white text-sm border border-white/30 focus:outline-none focus:ring-1 focus:ring-white focus:border-transparent placeholder-gray-400 transition-all duration-300 hover:border-white/50"
                      }
                    ),
                    errors.fullName && /* @__PURE__ */ jsx("span", { className: "text-red-400 text-xs font-medium", children: errors.fullName })
                  ] }),
                  /* @__PURE__ */ jsxs("div", { className: "space-y-1", children: [
                    /* @__PURE__ */ jsx("label", { className: "block text-white font-medium text-xs tracking-wide", children: /* @__PURE__ */ jsx("span", { className: "text-yellow-400", children: "Gender" }) }),
                    /* @__PURE__ */ jsxs(
                      "select",
                      {
                        name: "gender",
                        value: form.gender,
                        onChange: handleChange,
                        className: "w-full px-3 py-2.5 rounded-lg bg-black/40 backdrop-blur-sm text-white text-sm border border-white/30 focus:outline-none focus:ring-1 focus:ring-white focus:border-transparent transition-all duration-300 hover:border-white/50",
                        children: [
                          /* @__PURE__ */ jsx("option", { value: "", className: "bg-gray-800", children: "Select Gender" }),
                          /* @__PURE__ */ jsx("option", { value: "Male", className: "bg-gray-800", children: "Male" }),
                          /* @__PURE__ */ jsx("option", { value: "Female", className: "bg-gray-800", children: "Female" }),
                          /* @__PURE__ */ jsx("option", { value: "Other", className: "bg-gray-800", children: "Other" })
                        ]
                      }
                    ),
                    errors.gender && /* @__PURE__ */ jsx("span", { className: "text-red-400 text-xs font-medium", children: errors.gender })
                  ] }),
                  /* @__PURE__ */ jsxs("div", { className: "space-y-1", children: [
                    /* @__PURE__ */ jsx("label", { className: "block text-white font-medium text-xs tracking-wide", children: /* @__PURE__ */ jsx("span", { className: "text-yellow-400", children: "Date of Birth" }) }),
                    /* @__PURE__ */ jsx(
                      "input",
                      {
                        type: "date",
                        name: "dob",
                        value: form.dob,
                        onChange: handleChange,
                        className: "w-full px-3 py-2.5 rounded-lg bg-black/40 backdrop-blur-sm text-white text-sm border border-white/30 focus:outline-none focus:ring-1 focus:ring-white focus:border-transparent transition-all duration-300 hover:border-white/50"
                      }
                    ),
                    errors.dob && /* @__PURE__ */ jsx("span", { className: "text-red-400 text-xs font-medium", children: errors.dob })
                  ] }),
                  /* @__PURE__ */ jsxs("div", { className: "space-y-1", children: [
                    /* @__PURE__ */ jsx("label", { className: "block text-white font-medium text-xs tracking-wide", children: /* @__PURE__ */ jsx("span", { className: "text-yellow-400", children: "Place of Birth" }) }),
                    /* @__PURE__ */ jsxs("div", { className: "relative", children: [
                      /* @__PURE__ */ jsx(
                        "input",
                        {
                          type: "text",
                          value: locationDisplay || locationSearch,
                          onChange: (e) => {
                            setLocationSearch(e.target.value);
                            setLocationDisplay("");
                            setForm({ ...form, pobId: "" });
                          },
                          placeholder: "Search city, province, country",
                          className: "w-full px-3 py-2 rounded-lg bg-black/40 text-white text-sm border border-white/30 focus:outline-none focus:ring-1 focus:ring-white placeholder-gray-400"
                        }
                      ),
                      locationSearch.trim() !== "" && !locationDisplay && /* @__PURE__ */ jsxs("ul", { className: "absolute w-full max-h-48 overflow-y-auto bg-black/80 border border-white/30 rounded-lg mt-1 z-20", children: [
                        locationLoading && /* @__PURE__ */ jsx("li", { className: "px-3 py-2 text-gray-400", children: "Loading..." }),
                        locationError && /* @__PURE__ */ jsx("li", { className: "px-3 py-2 text-red-400", children: locationError }),
                        !locationLoading && !locationError && locations.filter((loc) => {
                          const search = locationSearch.trim().toLowerCase();
                          return loc.city.toLowerCase().includes(search) || loc.province.toLowerCase().includes(search) || loc.country.toLowerCase().includes(search);
                        }).slice(0, 20).map((loc) => /* @__PURE__ */ jsxs(
                          "li",
                          {
                            className: `px-3 py-2 cursor-pointer hover:bg-yellow-900/40 text-white`,
                            onClick: () => {
                              setForm({ ...form, pobId: loc.id.toString() });
                              setLocationDisplay(`${loc.city}, ${loc.province}, ${loc.country}`);
                              setLocationSearch("");
                            },
                            children: [
                              loc.city,
                              ", ",
                              loc.province,
                              ", ",
                              loc.country
                            ]
                          },
                          loc.id
                        )),
                        !locationLoading && !locationError && locations.filter((loc) => {
                          const search = locationSearch.trim().toLowerCase();
                          return loc.city.toLowerCase().includes(search) || loc.province.toLowerCase().includes(search) || loc.country.toLowerCase().includes(search);
                        }).length === 0 && /* @__PURE__ */ jsx("li", { className: "px-3 py-2 text-gray-400", children: "No results found" })
                      ] })
                    ] }),
                    form.pobId && locationDisplay && /* @__PURE__ */ jsxs("div", { className: "mt-1 text-xs text-gray-300", children: [
                      "Selected: ",
                      locationDisplay
                    ] }),
                    errors.pob && /* @__PURE__ */ jsx("span", { className: "text-red-400 text-xs font-medium", children: errors.pob })
                  ] }),
                  /* @__PURE__ */ jsxs("div", { className: "space-y-1", children: [
                    /* @__PURE__ */ jsx("label", { className: "block text-white font-medium text-xs tracking-wide", children: /* @__PURE__ */ jsx("span", { className: "text-yellow-400", children: "Time of Birth" }) }),
                    /* @__PURE__ */ jsxs("div", { className: "flex items-center space-x-3", children: [
                      /* @__PURE__ */ jsx(
                        "input",
                        {
                          type: "time",
                          name: "tob",
                          value: form.tob,
                          onChange: handleChange,
                          className: "flex-1 px-3 py-2.5 rounded-lg bg-black/40 backdrop-blur-sm text-white text-sm border border-white/30 focus:outline-none focus:ring-1 focus:ring-white focus:border-transparent transition-all duration-300 hover:border-white/50"
                        }
                      ),
                      /* @__PURE__ */ jsxs(
                        "select",
                        {
                          name: "tobPeriod",
                          value: form.tobPeriod,
                          onChange: handleChange,
                          className: "px-3 py-2.5 rounded-lg bg-black/40 backdrop-blur-sm text-white text-sm border border-white/30 focus:outline-none focus:ring-1 focus:ring-white focus:border-transparent transition-all duration-300 hover:border-white/50",
                          children: [
                            /* @__PURE__ */ jsx("option", { value: "AM", children: "AM" }),
                            /* @__PURE__ */ jsx("option", { value: "PM", children: "PM" })
                          ]
                        }
                      )
                    ] }),
                    errors.tob && /* @__PURE__ */ jsx("span", { className: "text-red-400 text-xs font-medium", children: errors.tob })
                  ] }),
                  /* @__PURE__ */ jsxs("div", { className: "space-y-1", children: [
                    /* @__PURE__ */ jsx("label", { className: "block text-white font-medium text-xs tracking-wide", children: /* @__PURE__ */ jsx("span", { className: "text-yellow-400", children: "Mobile Number" }) }),
                    /* @__PURE__ */ jsx(
                      PhoneInput,
                      {
                        international: true,
                        defaultCountry: "IN",
                        value: form.mobile,
                        onChange: handlePhoneChange,
                        className: "w-full px-3 py-2.5 rounded-lg bg-black/40 backdrop-blur-sm text-white text-sm border border-white/30 focus:outline-none focus:ring-1 focus:ring-white focus:border-transparent placeholder-gray-400 transition-all duration-300 hover:border-white/50"
                      }
                    ),
                    errors.mobile && /* @__PURE__ */ jsx("span", { className: "text-red-400 text-xs font-medium", children: errors.mobile })
                  ] }),
                  /* @__PURE__ */ jsxs("div", { className: "space-y-1", children: [
                    /* @__PURE__ */ jsx("label", { className: "block text-white font-medium text-xs tracking-wide", children: /* @__PURE__ */ jsx("span", { className: "text-yellow-400", children: "Email" }) }),
                    /* @__PURE__ */ jsx(
                      "input",
                      {
                        type: "email",
                        name: "email",
                        value: form.email,
                        onChange: handleChange,
                        placeholder: "Enter your email",
                        className: "w-full px-3 py-2.5 rounded-lg bg-black/40 backdrop-blur-sm text-white text-sm border border-white/30 focus:outline-none focus:ring-1 focus:ring-white focus:border-transparent placeholder-gray-400 transition-all duration-300 hover:border-white/50"
                      }
                    ),
                    errors.email && /* @__PURE__ */ jsx("span", { className: "text-red-400 text-xs font-medium", children: errors.email })
                  ] }),
                  /* @__PURE__ */ jsxs(
                    "button",
                    {
                      onClick: handleSubmit,
                      type: "button",
                      className: "group relative w-full py-3 mt-6 text-white font-bold rounded-lg text-base shadow-xl hover:shadow-white/10 transform hover:scale-[1.02] transition-all duration-300 overflow-hidden",
                      style: {
                        background: "linear-gradient(135deg, #230735 0%, #11001C 100%)"
                      },
                      children: [
                        /* @__PURE__ */ jsx("span", { className: "relative z-10 flex items-center justify-center space-x-2", children: /* @__PURE__ */ jsx("span", { children: "Get Register / Horoscope" }) }),
                        /* @__PURE__ */ jsx("div", { className: "absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 group-hover:animate-pulse" })
                      ]
                    }
                  ),
                  apiStatus.success && /* @__PURE__ */ jsx("div", { className: "mt-3 text-green-400 text-sm font-semibold text-center", children: apiStatus.success }),
                  apiStatus.error && /* @__PURE__ */ jsx("div", { className: "mt-3 text-red-400 text-sm font-semibold text-center", children: apiStatus.error })
                ] })
              ] })
            ]
          }
        ) }) })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "text-center mt-12" })
    ] }) })
  ] });
};
const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };
  const navigate = useNavigate();
  const handleBookSlot = () => {
    return navigate("/login");
  };
  return /* @__PURE__ */ jsxs("nav", { className: "sticky top-0 z-50 border-b border-purple-800 border-opacity-30", style: { background: "#230735" }, children: [
    /* @__PURE__ */ jsx("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8", children: /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between h-16", children: [
      /* @__PURE__ */ jsx("div", { className: "flex items-center space-x-2", children: /* @__PURE__ */ jsx(
        "img",
        {
          src: "/logo.png",
          alt: "AstroVision Logo",
          className: "h-23 w-23 object-contain"
        }
      ) }),
      /* @__PURE__ */ jsxs("div", { className: "hidden md:flex flex-1 justify-center items-center space-x-6", children: [
        /* @__PURE__ */ jsx(
          "a",
          {
            href: "/",
            className: "text-white hover:text-yellow-400 transition-colors",
            children: "Home"
          }
        ),
        /* @__PURE__ */ jsx(
          "a",
          {
            href: "/about",
            className: "text-white hover:text-yellow-400 transition-colors",
            children: "About Us"
          }
        ),
        /* @__PURE__ */ jsx(
          "a",
          {
            href: "/pricing",
            className: "text-white hover:text-yellow-400 transition-colors",
            children: "Pricing"
          }
        ),
        /* @__PURE__ */ jsx(
          "a",
          {
            href: "#contact",
            className: "text-white hover:text-yellow-400 transition-colors",
            children: "Contact Us"
          }
        )
      ] }),
      /* @__PURE__ */ jsx("div", { className: "hidden md:flex", children: /* @__PURE__ */ jsx("button", { className: "px-4 py-2 bg-gradient-to-r from-yellow-500 to-yellow-600 text-black font-semibold rounded-md transition-all hover:scale-105 cursor-pointer", onClick: handleBookSlot, children: "Login" }) }),
      /* @__PURE__ */ jsx("div", { className: "md:hidden flex items-center", children: /* @__PURE__ */ jsx(
        "button",
        {
          onClick: toggleMenu,
          className: "text-white focus:outline-none",
          children: /* @__PURE__ */ jsx(
            "svg",
            {
              className: "w-6 h-6",
              fill: "none",
              stroke: "currentColor",
              viewBox: "0 0 24 24",
              xmlns: "http://www.w3.org/2000/svg",
              children: /* @__PURE__ */ jsx(
                "path",
                {
                  strokeLinecap: "round",
                  strokeLinejoin: "round",
                  strokeWidth: "2",
                  d: "M4 6h16M4 12h16M4 18h16"
                }
              )
            }
          )
        }
      ) })
    ] }) }),
    isOpen && /* @__PURE__ */ jsx("div", { className: "md:hidden bg-black bg-opacity-50 absolute w-full left-0 top-16 py-4", children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center space-y-4", children: [
      /* @__PURE__ */ jsx(
        "a",
        {
          href: "/",
          className: "text-white hover:text-yellow-400 transition-colors",
          children: "Home"
        }
      ),
      /* @__PURE__ */ jsx(
        "a",
        {
          href: "/about",
          className: "text-white hover:text-yellow-400 transition-colors",
          children: "About Us"
        }
      ),
      /* @__PURE__ */ jsx(
        "a",
        {
          href: "/pricing",
          className: "text-white hover:text-yellow-400 transition-colors",
          children: "Pricing"
        }
      ),
      /* @__PURE__ */ jsx(
        "a",
        {
          href: "#contact",
          className: "text-white hover:text-yellow-400 transition-colors",
          children: "Contact Us"
        }
      ),
      /* @__PURE__ */ jsx("button", { className: "mt-2 px-4 py-2 bg-gradient-to-r from-yellow-500 to-yellow-600 text-black font-semibold rounded-md transition-all hover:scale-105 cursor-pointer", onClick: handleBookSlot, children: "Login" })
    ] }) })
  ] });
};
const HeroSection = () => {
  return /* @__PURE__ */ jsx(
    "section",
    {
      className: "h-screen flex items-center justify-center relative",
      style: {
        backgroundImage: `url('/astrology-hero.jpg')`,
        // Set the background image dynamically
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed"
      },
      children: /* @__PURE__ */ jsxs("div", { className: "text-center text-white px-4 z-10", children: [
        /* @__PURE__ */ jsx("h1", { className: "text-5xl md:text-7xl font-bold mb-6 text-gradient-gold", children: "Unlock Your Destiny" }),
        /* @__PURE__ */ jsx("p", { className: "text-xl md:text-2xl mb-8 max-w-3xl mx-auto text-gray-200", children: "Discover the secrets of the stars and planets. Get personalized astrological insights from our expert astrologers and transform your life's journey." }),
        /* @__PURE__ */ jsxs("div", { className: "flex flex-col sm:flex-row gap-4 justify-center", children: [
          /* @__PURE__ */ jsx("button", { className: "bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-black font-semibold px-8 py-3 rounded-full transition-all transform hover:scale-105 cursor-pointer", children: "Get Slot Now" }),
          /* @__PURE__ */ jsx("button", { className: "border-2 border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-black font-semibold px-8 py-3 rounded-full transition-all cursor-pointer", children: "Learn More" })
        ] })
      ] })
    }
  );
};
const AstroCard = ({ image, name, experience }) => {
  return /* @__PURE__ */ jsx("div", { className: "bg-gradient-to-br from-purple-600 via-purple-500 to-yellow-500 bg-opacity-30 glass rounded-2xl p-6 min-w-[280px] sm:w-full md:w-[320px] lg:w-[350px] border border-purple-600 border-opacity-30 hover:border-yellow-400 hover:border-opacity-50 transition-all hover:scale-105 transform", children: /* @__PURE__ */ jsxs("div", { className: "text-center", children: [
    /* @__PURE__ */ jsx(
      "img",
      {
        src: image,
        alt: name,
        className: "w-20 h-20 rounded-full mx-auto mb-4 border-4 border-yellow-400"
      }
    ),
    /* @__PURE__ */ jsx("h3", { className: "text-white font-semibold text-lg sm:text-base md:text-lg mb-2", children: name }),
    /* @__PURE__ */ jsx("p", { className: "text-yellow-400 text-sm sm:text-xs md:text-sm mb-2", children: experience }),
    /* @__PURE__ */ jsx("button", { className: "bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white px-6 py-2 rounded-full font-medium transition-all w-full cursor-pointer", children: "Consult Now" })
  ] }) });
};
const InfoSection = ({
  image,
  heading,
  text,
  stats,
  buttonText,
  reverse = false
}) => {
  const paragraphs = Array.isArray(text) ? text : [text];
  return /* @__PURE__ */ jsx(
    "section",
    {
      className: `py-16 px-4 ${reverse ? "bg-black bg-opacity-20" : "bg-gradient-to-r from-purple-700 to-blue-800"}`,
      children: /* @__PURE__ */ jsx("div", { className: "max-w-7xl mx-auto", children: /* @__PURE__ */ jsxs(
        "div",
        {
          className: `grid grid-cols-1 md:grid-cols-2 gap-12 items-center ${reverse ? "md:grid-cols-2-reverse" : ""}`,
          children: [
            /* @__PURE__ */ jsxs("div", { className: `relative ${reverse ? "order-1" : "order-2"}`, children: [
              /* @__PURE__ */ jsx(
                "img",
                {
                  src: image,
                  alt: heading,
                  className: "w-full h-auto rounded-2xl shadow-2xl"
                }
              ),
              /* @__PURE__ */ jsx("div", { className: "absolute -top-6 -right-6 w-24 h-24 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center", children: /* @__PURE__ */ jsx("svg", { className: "w-10 h-10 text-black", fill: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx("path", { d: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" }) }) })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: `text-white ${reverse ? "order-2" : "order-1"}`, children: [
              /* @__PURE__ */ jsx("h2", { className: "text-4xl md:text-5xl font-bold mb-6 text-yellow-400", children: heading }),
              paragraphs.map((p, idx) => /* @__PURE__ */ jsx("p", { className: "text-gray-300 text-lg mb-6 leading-relaxed", children: p }, idx)),
              stats && stats.length > 0 && /* @__PURE__ */ jsx("div", { className: "flex items-center space-x-6 mb-8", children: stats.map((stat, idx) => /* @__PURE__ */ jsxs("div", { className: "text-center", children: [
                /* @__PURE__ */ jsx("div", { className: "text-3xl font-bold text-yellow-400", children: stat.value }),
                /* @__PURE__ */ jsx("div", { className: "text-sm text-gray-400", children: stat.label })
              ] }, idx)) }),
              buttonText && /* @__PURE__ */ jsx("button", { className: "bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white px-8 py-3 rounded-full font-semibold transition-all transform hover:scale-105 cursor-pointer", children: buttonText })
            ] })
          ]
        }
      ) })
    }
  );
};
const ContactUs = () => {
  return /* @__PURE__ */ jsx("section", { id: "contact", className: "py-16 px-4 bg-gradient-to-r from-indigo-900 to-purple-900", children: /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto", children: [
    /* @__PURE__ */ jsxs("div", { className: "text-center mb-12", children: [
      /* @__PURE__ */ jsx("h2", { className: "text-4xl font-bold text-white mb-4", children: "Contact Us" }),
      /* @__PURE__ */ jsx("p", { className: "text-gray-300 text-lg", children: "Ready to discover your cosmic destiny? Get in touch with us today." })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "grid md:grid-cols-2 gap-12", children: [
      /* @__PURE__ */ jsxs("div", { className: "bg-white bg-opacity-10 glass rounded-2xl p-8 border border-purple-600 border-opacity-30", children: [
        /* @__PURE__ */ jsx("h3", { className: "text-2xl font-semibold text-white mb-6", children: "Get Your Reading" }),
        /* @__PURE__ */ jsx("form", { children: /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
          /* @__PURE__ */ jsx(
            "input",
            {
              type: "text",
              placeholder: "Full Name",
              className: "w-full bg-white bg-opacity-10 border border-purple-600 rounded-lg px-4 py-3 text-black placeholder-gray-300 focus:outline-none focus:border-yellow-400 transition-colors"
            }
          ),
          /* @__PURE__ */ jsx(
            "input",
            {
              type: "email",
              placeholder: "Email Address",
              className: "w-full bg-white bg-opacity-10 border border-purple-600 rounded-lg px-4 py-3 text-black placeholder-gray-300 focus:outline-none focus:border-yellow-400 transition-colors"
            }
          ),
          /* @__PURE__ */ jsx(
            "textarea",
            {
              rows: 4,
              placeholder: "Your Message or Questions",
              className: "w-full bg-white bg-opacity-10 border border-purple-600 rounded-lg px-4 py-3 text-black placeholder-gray-300 resize-none focus:outline-none focus:border-yellow-400 transition-colors"
            }
          ),
          /* @__PURE__ */ jsx("button", { className: "w-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-black font-semibold py-3 rounded-lg transition-all transform hover:scale-105 cursor-pointer", children: "Send Messge" })
        ] }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "text-white", children: [
        /* @__PURE__ */ jsx("h3", { className: "text-2xl font-semibold mb-8", children: "Reach Out to Us" }),
        /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center space-x-4", children: [
            /* @__PURE__ */ jsx("div", { className: "w-12 h-12 bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-full flex items-center justify-center", children: /* @__PURE__ */ jsx(
              "svg",
              {
                className: "w-6 h-6 text-black",
                fill: "none",
                stroke: "currentColor",
                viewBox: "0 0 24 24",
                children: /* @__PURE__ */ jsx(
                  "path",
                  {
                    strokeLinecap: "round",
                    strokeLinejoin: "round",
                    strokeWidth: "2",
                    d: "M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  }
                )
              }
            ) }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("h4", { className: "font-semibold text-yellow-400", children: "Phone" }),
              /* @__PURE__ */ jsx("p", { className: "text-gray-300", children: "+91 98765 43210" }),
              /* @__PURE__ */ jsx("p", { className: "text-gray-300", children: "+91 87654 32109" })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center space-x-4", children: [
            /* @__PURE__ */ jsx("div", { className: "w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center", children: /* @__PURE__ */ jsx(
              "svg",
              {
                className: "w-6 h-6 text-white",
                fill: "none",
                stroke: "currentColor",
                viewBox: "0 0 24 24",
                children: /* @__PURE__ */ jsx(
                  "path",
                  {
                    strokeLinecap: "round",
                    strokeLinejoin: "round",
                    strokeWidth: "2",
                    d: "M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  }
                )
              }
            ) }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("h4", { className: "font-semibold text-yellow-400", children: "Email" }),
              /* @__PURE__ */ jsx("p", { className: "text-gray-300", children: "info@astrology.com" }),
              /* @__PURE__ */ jsx("p", { className: "text-gray-300", children: "consultations@astrology.com" })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center space-x-4", children: [
            /* @__PURE__ */ jsx("div", { className: "w-12 h-12 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-full flex items-center justify-center", children: /* @__PURE__ */ jsxs(
              "svg",
              {
                className: "w-6 h-6 text-white",
                fill: "none",
                stroke: "currentColor",
                viewBox: "0 0 24 24",
                children: [
                  /* @__PURE__ */ jsx(
                    "path",
                    {
                      strokeLinecap: "round",
                      strokeLinejoin: "round",
                      strokeWidth: "2",
                      d: "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "path",
                    {
                      strokeLinecap: "round",
                      strokeLinejoin: "round",
                      strokeWidth: "2",
                      d: "M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    }
                  )
                ]
              }
            ) }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("h4", { className: "font-semibold text-yellow-400", children: "Address" }),
              /* @__PURE__ */ jsx("p", { className: "text-gray-300", children: "123 Cosmic Center" }),
              /* @__PURE__ */ jsx("p", { className: "text-gray-300", children: "Hyderabad, Telangana 500001" })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center space-x-4", children: [
            /* @__PURE__ */ jsx("div", { className: "w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center", children: /* @__PURE__ */ jsxs(
              "svg",
              {
                className: "w-6 h-6 text-white",
                fill: "none",
                stroke: "currentColor",
                viewBox: "0 0 24 24",
                children: [
                  /* @__PURE__ */ jsx("circle", { cx: "12", cy: "12", r: "10" }),
                  /* @__PURE__ */ jsx("polyline", { points: "12,6 12,12 16,14" })
                ]
              }
            ) }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("h4", { className: "font-semibold text-yellow-400", children: "Working Hours" }),
              /* @__PURE__ */ jsx("p", { className: "text-gray-300", children: "Mon - Fri: 9:00 AM - 8:00 PM" }),
              /* @__PURE__ */ jsx("p", { className: "text-gray-300", children: "Sat - Sun: 10:00 AM - 6:00 PM" })
            ] })
          ] })
        ] })
      ] })
    ] })
  ] }) });
};
const Footer = () => {
  return /* @__PURE__ */ jsx("footer", { className: "bg-black bg-opacity-40 text-gray-200 py-8", children: /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto px-4", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex flex-col md:flex-row justify-between items-center mb-4", children: [
      /* @__PURE__ */ jsxs("div", { className: "text-white text-center md:text-left mb-4 md:mb-0", children: [
        /* @__PURE__ */ jsx("h2", { className: "text-3xl font-bold text-yellow-400", children: "AstroVision" }),
        /* @__PURE__ */ jsx("p", { className: "text-sm", children: "Discover your cosmic journey with our astrology experts." })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex justify-center md:justify-end space-x-6", children: [
        /* @__PURE__ */ jsx("a", { href: "#", className: "text-yellow-400 hover:text-white", children: /* @__PURE__ */ jsx("svg", { className: "h-6 w-6", fill: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx("path", { d: "M7 2C4.24 2 2 4.24 2 7v10c0 2.76 2.24 5 5 5h10c2.76 0 5-2.24 5-5V7c0-2.76-2.24-5-5-5H7zm10 2c1.65 0 3 1.35 3 3v10c0 1.65-1.35 3-3 3H7c-1.65 0-3-1.35-3-3V7c0-1.65 1.35-3 3-3h10zm-5 3a5 5 0 100 10 5 5 0 000-10zm0 2a3 3 0 110 6 3 3 0 010-6zm4.5-2a1.5 1.5 0 100 3 1.5 1.5 0 000-3z" }) }) }),
        /* @__PURE__ */ jsx("a", { href: "#", className: "text-yellow-400 hover:text-white", children: /* @__PURE__ */ jsx("svg", { className: "h-6 w-6", fill: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx("path", { d: "M22 12a10 10 0 10-11.62 9.87v-7h-2.3v-2.87h2.3V9.41c0-2.27 1.35-3.53 3.43-3.53.99 0 2.02.18 2.02.18v2.23h-1.14c-1.12 0-1.47.7-1.47 1.42v1.7h2.5l-.4 2.87h-2.1v7A10 10 0 0022 12z" }) }) }),
        /* @__PURE__ */ jsx("a", { href: "#", className: "text-yellow-400 hover:text-white", children: /* @__PURE__ */ jsx("svg", { className: "h-6 w-6", fill: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx("path", { d: "M12 2a10 10 0 00-8.94 14.39L2 22l5.8-1.94A10 10 0 1012 2zm0 18a8 8 0 01-4.23-1.2l-.3-.18-3.44 1.15 1.13-3.35-.2-.34A8 8 0 1112 20zm4.35-5.65c-.24-.12-1.42-.7-1.64-.77-.22-.08-.38-.12-.53.12-.16.24-.61.77-.75.93-.14.16-.28.18-.52.06-.24-.12-1.01-.37-1.92-1.18-.71-.63-1.19-1.4-1.33-1.64-.14-.24-.01-.38.11-.5.12-.12.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.53-1.28-.73-1.76-.2-.48-.4-.42-.53-.43-.14-.01-.3-.01-.46-.01-.16 0-.42.06-.64.3-.22.24-.85.82-.85 2 0 1.18.86 2.31.98 2.47.12.16 1.7 2.59 4.1 3.63.57.25 1.01.4 1.36.51.57.18 1.09.15 1.5.09.46-.07 1.42-.58 1.63-1.13.2-.55.2-1.03.14-1.13-.06-.1-.22-.16-.46-.28z" }) }) })
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "text-center", children: /* @__PURE__ */ jsx("p", { className: "text-sm", children: "© 2025 Astrology. All rights reserved." }) })
  ] }) });
};
const astrologers = [{
  id: 1,
  image: "https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=200&h=200&fit=crop&crop=face",
  name: "Dr. Maya Sharma",
  experience: "15 Years of Experience"
}, {
  id: 2,
  image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=face",
  name: "Pandit Rajesh Kumar",
  experience: "22 Years of Experience"
}, {
  id: 3,
  image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop&crop=face",
  name: "Smt. Priya Devi",
  experience: "18 Years of Experience"
}, {
  id: 4,
  image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face",
  name: "Guru Arjun Singh",
  experience: "25 Years of Experience"
}, {
  id: 5,
  image: "https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=200&h=200&fit=crop&crop=face",
  name: "Dr. Kavitha Rao",
  experience: "12 Years of Experience"
}];
const Home = () => {
  return /* @__PURE__ */ jsxs("div", {
    children: [/* @__PURE__ */ jsx(Navbar, {}), /* @__PURE__ */ jsx(HoroscopeForm, {}), /* @__PURE__ */ jsx(HeroSection, {}), /* @__PURE__ */ jsx("section", {
      className: "py-16 px-4 bg-gradient-to-r from-purple-700 to-yellow-600",
      children: /* @__PURE__ */ jsxs("div", {
        className: "max-w-7xl mx-auto",
        children: [/* @__PURE__ */ jsxs("div", {
          className: "text-center mb-12",
          children: [/* @__PURE__ */ jsx("h2", {
            className: "text-4xl font-bold text-white mb-4",
            children: "Meet Our Expert Astrologers"
          }), /* @__PURE__ */ jsx("p", {
            className: "text-gray-300 text-lg",
            children: "Consult with experienced professionals who can guide your path"
          })]
        }), /* @__PURE__ */ jsx("div", {
          className: "overflow-x-auto pb-4 bg-transparent scroll-container",
          children: /* @__PURE__ */ jsx("div", {
            className: "flex space-x-6 w-max",
            children: astrologers.map((astro) => /* @__PURE__ */ jsx(AstroCard, {
              image: astro.image,
              name: astro.name,
              experience: astro.experience
            }, astro.id))
          })
        })]
      })
    }), /* @__PURE__ */ jsx(InfoSection, {
      image: "/img1.jpg",
      heading: "Ancient Wisdom, Modern Insights",
      text: ["Our astrology practice combines thousands of years of ancient wisdom with modern psychological insights.", "We believe that understanding the cosmic influences can help you make better decisions, improve relationships, and find your true purpose in life."],
      stats: [{
        value: "1000+",
        label: "Happy Clients"
      }, {
        value: "25+",
        label: "Years Experience"
      }, {
        value: "5★",
        label: "Average Rating"
      }]
    }), /* @__PURE__ */ jsx(InfoSection, {
      image: "/img2.jpg",
      heading: "Comprehensive Astrological Services",
      text: ["Understand relationship dynamics and compatibility through synastry and composite chart analysis.", "Forecast future trends and important life events using advanced astrological techniques."],
      buttonText: "Explore All Services",
      reverse: true
    }), /* @__PURE__ */ jsx(ContactUs, {}), /* @__PURE__ */ jsx(Footer, {})]
  });
};
const home = UNSAFE_withComponentProps(Home);
const route1 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: home
}, Symbol.toStringTag, { value: "Module" }));
const Pricing = () => {
  const [isYearly, setIsYearly] = useState(false);
  const navigate = useNavigate();
  const togglePricing = () => setIsYearly(!isYearly);
  const plans = [
    {
      name: "Basic Plan",
      monthlyPrice: 29.99,
      yearlyPrice: 299.99,
      features: [
        "1 Personal Birth Chart Reading",
        "1 Relationship Compatibility Analysis",
        "Email Consultation",
        "Weekly Astrology Updates"
      ]
    },
    {
      name: "Plus Plan",
      monthlyPrice: 59.99,
      yearlyPrice: 599.99,
      features: [
        "Everything in Basic Plan",
        "2 Personal Birth Chart Readings",
        "1 Career Guidance Analysis",
        "Monthly Relationship Compatibility Analysis",
        "Priority Email Consultation"
      ]
    },
    {
      name: "Premium Plan",
      monthlyPrice: 99.99,
      yearlyPrice: 999.99,
      features: [
        "Everything in Plus Plan",
        "Unlimited Personal Birth Chart Readings",
        "Weekly Relationship Compatibility Analysis",
        "Full Yearly Astrology Forecast",
        "VIP 1-on-1 Phone Consultation"
      ]
    }
  ];
  const handleBookSlot = (amount) => {
    navigate("/", { state: { amount } });
  };
  return /* @__PURE__ */ jsxs("div", { children: [
    /* @__PURE__ */ jsx(Navbar, {}),
    /* @__PURE__ */ jsx("section", { className: "py-16 px-4", children: /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto text-center", children: [
      /* @__PURE__ */ jsx("h2", { className: "text-4xl md:text-5xl font-bold text-gray-800 mb-6", children: "Choose Your Plan" }),
      /* @__PURE__ */ jsx("p", { className: "text-lg text-gray-600 mb-12", children: "Select the perfect plan to unlock the secrets of the stars and get personalized astrological guidance." }),
      /* @__PURE__ */ jsx("div", { className: "mb-8", children: /* @__PURE__ */ jsx(
        "button",
        {
          onClick: togglePricing,
          className: "text-white bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 px-6 py-2 rounded-full cursor-pointer",
          children: isYearly ? "Switch to Monthly" : "Switch to Yearly"
        }
      ) }),
      /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8", children: plans.map((plan, index) => /* @__PURE__ */ jsxs(
        "div",
        {
          className: "bg-white shadow-xl rounded-xl p-8 border border-gray-300 hover:border-yellow-400 transition-all transform hover:scale-105 flex flex-col",
          children: [
            /* @__PURE__ */ jsx("h3", { className: "text-3xl font-semibold text-yellow-400 mb-4", children: plan.name }),
            /* @__PURE__ */ jsxs("p", { className: "text-4xl font-bold text-gray-800 mb-4", children: [
              "₹",
              isYearly ? plan.yearlyPrice.toFixed(2) : plan.monthlyPrice.toFixed(2),
              " ",
              /* @__PURE__ */ jsx("span", { className: "text-sm text-gray-500", children: isYearly ? "/ year" : "/ month" })
            ] }),
            /* @__PURE__ */ jsx("ul", { className: "text-gray-600 mb-6 flex-grow", children: plan.features.map((feature, idx) => /* @__PURE__ */ jsxs("li", { className: "mb-2", children: [
              /* @__PURE__ */ jsx(
                "svg",
                {
                  className: "inline-block h-5 w-5 text-yellow-400 mr-2",
                  fill: "currentColor",
                  viewBox: "0 0 24 24",
                  children: /* @__PURE__ */ jsx(
                    "path",
                    {
                      d: "M9 11l3 3L22 4",
                      stroke: "currentColor",
                      strokeWidth: "2",
                      strokeLinecap: "round",
                      strokeLinejoin: "round"
                    }
                  )
                }
              ),
              feature
            ] }, idx)) }),
            /* @__PURE__ */ jsx("div", { className: "mt-auto", children: /* @__PURE__ */ jsx(
              "button",
              {
                onClick: () => handleBookSlot(
                  isYearly ? plan.yearlyPrice : plan.monthlyPrice
                ),
                className: "w-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-black font-semibold py-3 rounded-lg transition-all hover:scale-105 cursor-pointer",
                children: "Book Slot"
              }
            ) })
          ]
        },
        index
      )) })
    ] }) }),
    /* @__PURE__ */ jsx(Footer, {})
  ] });
};
const pricing = UNSAFE_withComponentProps(function PricingPage() {
  var _a;
  const url = useLocation();
  const section = (_a = url == null ? void 0 : url.pathname) == null ? void 0 : _a.split("/")[1];
  console.log("route: ", section);
  switch (section) {
    case "pricing":
      return /* @__PURE__ */ jsx(Pricing, {});
    default:
      return /* @__PURE__ */ jsx("div", {
        children: "Section not found"
      });
  }
});
const route2 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: pricing
}, Symbol.toStringTag, { value: "Module" }));
const loader = async ({
  request
}) => {
  var _a, _b;
  try {
    const url = new URL(request.url);
    const paymentId = url.searchParams.get("paymentId");
    if (!paymentId) {
      return new Response(JSON.stringify({
        error: "Missing paymentId"
      }), {
        status: 400,
        headers: {
          "Content-Type": "application/json"
        }
      });
    }
    const razorpayKey = "rzp_test_REL5i4sFob9AwE";
    const razorpaySecret = "zPot7U8zDeWgpgiMlY03AHdi";
    let payment = {
      id: paymentId,
      entity: "payment"
    };
    try {
      const res = await fetch$1(`https://api.razorpay.com/v1/payments/${paymentId}`, {
        headers: {
          Authorization: `Basic ${Buffer.from(`${razorpayKey}:${razorpaySecret}`).toString("base64")}`
        }
      });
      const data = await res.json();
      if (res.ok && data) {
        payment = data;
      } else {
        payment.status = "Failed to fetch payment";
        payment.method = JSON.stringify(data);
      }
    } catch (err) {
      payment.status = "Error fetching payment";
      payment.method = err.message;
    }
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([600, 700]);
    const {
      width,
      height
    } = page.getSize();
    const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const helveticaBoldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    page.drawRectangle({
      x: 0,
      y: height - 100,
      width,
      height: 100,
      color: rgb(0.95, 0.85, 0.2)
      // golden header
    });
    page.drawText("AstroVision", {
      x: 80,
      y: height - 70,
      size: 30,
      font: helveticaBoldFont,
      color: rgb(0.1, 0.1, 0.1)
    });
    page.drawText("Payment Receipt", {
      x: 50,
      y: height - 140,
      size: 24,
      font: helveticaBoldFont
    });
    const boxX = 50;
    let boxY = height - 200;
    const boxWidth = 500;
    const boxHeight = 200;
    page.drawRectangle({
      x: boxX,
      y: boxY - boxHeight,
      width: boxWidth,
      height: boxHeight,
      borderColor: rgb(0.2, 0.2, 0.2),
      borderWidth: 1.5,
      color: rgb(0.98, 0.98, 0.98)
    });
    const lineGap = 25;
    let textY = boxY - 40;
    page.drawText(`Payment ID: ${payment.id || "N/A"}`, {
      x: boxX + 20,
      y: textY,
      size: 16,
      font: helveticaFont
    });
    textY -= lineGap;
    page.drawText(`Amount Paid: INR ${payment.amount ? payment.amount / 100 : "N/A"}`, {
      x: boxX + 20,
      y: textY,
      size: 16,
      font: helveticaFont,
      color: rgb(0.8, 0.5, 0.1)
    });
    textY -= lineGap;
    page.drawText(`Status: ${payment.status || "N/A"}`, {
      x: boxX + 20,
      y: textY,
      size: 16,
      font: helveticaFont,
      color: ((_a = payment.status) == null ? void 0 : _a.toLowerCase()) === "captured" ? rgb(0, 0.6, 0) : rgb(0.8, 0, 0)
    });
    textY -= lineGap;
    page.drawText(`Method: ${payment.method || "N/A"}`, {
      x: boxX + 20,
      y: textY,
      size: 16,
      font: helveticaFont
    });
    textY -= lineGap;
    page.drawText(`Contact: ${payment.contact || "N/A"}`, {
      x: boxX + 20,
      y: textY,
      size: 16,
      font: helveticaFont
    });
    textY -= lineGap;
    page.drawText(`Email: ${payment.email || "N/A"}`, {
      x: boxX + 20,
      y: textY,
      size: 16,
      font: helveticaFont
    });
    textY -= lineGap;
    page.drawText(`Date: ${payment.created_at ? new Date(payment.created_at * 1e3).toLocaleString() : "N/A"}`, {
      x: boxX + 20,
      y: textY,
      size: 16,
      font: helveticaFont
    });
    if (((_b = payment.status) == null ? void 0 : _b.toLowerCase()) === "captured") {
      page.drawText("Paid Successfully", {
        x: boxX + 350,
        y: boxY - 40,
        size: 14,
        font: helveticaBoldFont,
        color: rgb(0, 0.6, 0)
      });
    }
    page.drawText("Thank you for choosing AstroVision!", {
      x: 50,
      y: 50,
      size: 14,
      font: helveticaFont,
      color: rgb(0.3, 0.3, 0.3)
    });
    const pdfBytes = await pdfDoc.save();
    return new Response(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="payment_receipt_${paymentId}.pdf"`
      }
    });
  } catch (err) {
    console.error("Unexpected error:", err);
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([600, 400]);
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    page.drawText("Failed to generate PDF", {
      x: 50,
      y: 350,
      size: 24,
      font
    });
    page.drawText(`Error: ${err.message}`, {
      x: 50,
      y: 300,
      size: 16,
      font
    });
    const pdfBytes = await pdfDoc.save();
    return new Response(Buffer.from(pdfBytes), {
      status: 500,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="payment_error.pdf"`
      }
    });
  }
};
const route3 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  loader
}, Symbol.toStringTag, { value: "Module" }));
const About = () => {
  return /* @__PURE__ */ jsxs("div", { className: "flex flex-col min-h-screen", children: [
    /* @__PURE__ */ jsx(Navbar, {}),
    /* @__PURE__ */ jsx("main", { className: "flex-1 bg-gray-100 py-16 px-4", children: /* @__PURE__ */ jsxs("div", { className: "max-w-3xl mx-auto flex flex-col items-center gap-8", children: [
      /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(
        "img",
        {
          src: "/think_img.jpg",
          alt: "Thinking Person",
          className: "w-full max-w-sm mx-auto animate-bounce-slow rounded-lg shadow-lg"
        }
      ) }),
      /* @__PURE__ */ jsxs("div", { className: "text-center", children: [
        /* @__PURE__ */ jsx("h1", { className: "text-4xl font-bold text-gray-800 mb-6", children: "About AstroVision" }),
        /* @__PURE__ */ jsxs("p", { className: "text-lg text-gray-700 mb-4", children: [
          "At ",
          /* @__PURE__ */ jsx("span", { className: "font-semibold text-yellow-500", children: "AstroVision" }),
          ", we believe that the stars hold the key to understanding your life's journey. Our expert astrologers provide personalized insights to help you navigate challenges, uncover opportunities, and align with your true potential."
        ] }),
        /* @__PURE__ */ jsx("p", { className: "text-lg text-gray-700 mb-4", children: "Whether you are seeking guidance in love, career, health, or personal growth, our astrology consultations are tailored to bring clarity, wisdom, and actionable advice into your life." }),
        /* @__PURE__ */ jsx("p", { className: "text-lg text-gray-700", children: "Explore the cosmic patterns that shape your destiny and take the first step towards a brighter, more enlightened future." })
      ] })
    ] }) }),
    /* @__PURE__ */ jsx(Footer, {})
  ] });
};
const about = UNSAFE_withComponentProps(function PricingPage2() {
  var _a;
  const url = useLocation();
  const section = (_a = url == null ? void 0 : url.pathname) == null ? void 0 : _a.split("/")[1];
  console.log("route: ", section);
  switch (section) {
    case "about":
      return /* @__PURE__ */ jsx(About, {});
    default:
      return /* @__PURE__ */ jsx("div", {
        children: "Section not found"
      });
  }
});
const route4 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: about
}, Symbol.toStringTag, { value: "Module" }));
const phoneInputCustomStyles = `
	.PhoneInputCountrySelect {
		background-color: #230735 !important;
		color: #fff !important;
	}
	.PhoneInputCountrySelect option {
		background-color: #230735 !important;
		color: #fff !important;
	}
`;
const Login = () => {
  const [mobile, setMobile] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const handleSendOtp = async () => {
    setMessage("");
    if (!mobile) {
      setMessage("Please enter your mobile number.");
      return;
    }
    setIsLoading(true);
    try {
      const res = await requestOtp(mobile);
      setOtpSent(true);
      setMessage(res.message + (res.otp_for_testing_only ? ` (OTP: ${res.otp_for_testing_only})` : ""));
    } catch (err) {
      setMessage(err.message);
    }
    setIsLoading(false);
  };
  const handleSubmit = async () => {
    setMessage("");
    if (!otp) {
      setMessage("Please enter the OTP.");
      return;
    }
    setIsLoading(true);
    try {
      const res = await verifyOtp(mobile, otp);
      setMessage(res.message);
    } catch (err) {
      setMessage(err.message);
    }
    setIsLoading(false);
  };
  const handleResendOtp = () => {
    setOtp("");
    setMessage("");
    setOtpSent(false);
  };
  return /* @__PURE__ */ jsxs("div", { className: "min-h-screen flex items-center justify-center bg-gradient-to-br from-[#230735] to-[#11001C] p-4", children: [
    /* @__PURE__ */ jsx("style", { children: phoneInputCustomStyles }),
    /* @__PURE__ */ jsxs("div", { className: "w-full max-w-md bg-gradient-to-br from-[#230735] to-[#11001C] border border-purple-900/40 shadow-2xl rounded-2xl p-8 backdrop-blur-xl", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center mb-6", children: [
        /* @__PURE__ */ jsx("div", { className: "bg-yellow-400/90 rounded-full p-3 shadow-lg mb-2", children: /* @__PURE__ */ jsx(FiUser, { className: "text-[#230735] text-3xl" }) }),
        /* @__PURE__ */ jsx("h2", { className: "text-3xl font-extrabold text-center text-white tracking-wide", children: "Login" }),
        /* @__PURE__ */ jsx("div", { className: "w-16 h-1 bg-gradient-to-r from-yellow-400 to-purple-700 rounded-full mt-2" })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "block text-white text-sm font-semibold mb-2", children: "Mobile Number" }),
          /* @__PURE__ */ jsx(
            PhoneInput,
            {
              international: true,
              defaultCountry: "IN",
              value: mobile,
              onChange: (value) => setMobile(value || ""),
              className: "w-full px-4 py-3 rounded-lg bg-black/40 backdrop-blur-sm text-white text-base border border-yellow-400/40 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent placeholder-gray-400 transition-all duration-300 hover:border-yellow-400/70"
            }
          )
        ] }),
        !otpSent && /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: handleSendOtp,
            className: "w-full py-3 bg-gradient-to-r from-yellow-400 to-yellow-600 text-[#230735] font-bold rounded-lg shadow-lg hover:scale-105 transition-all duration-200 cursor-pointer",
            children: "Send OTP"
          }
        ),
        otpSent && /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: "block text-white text-sm font-semibold mb-2", children: "Enter OTP" }),
            /* @__PURE__ */ jsx(
              "input",
              {
                type: "text",
                value: otp,
                onChange: (e) => setOtp(e.target.value),
                placeholder: "Enter OTP",
                className: "w-full px-4 py-3 rounded-lg bg-black/40 backdrop-blur-sm text-white text-base border border-yellow-400/40 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent placeholder-gray-400 transition-all duration-300 hover:border-yellow-400/70"
              }
            )
          ] }),
          /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: handleSubmit,
              className: "w-full py-3 mt-4 bg-gradient-to-r from-green-400 to-green-600 text-[#230735] font-bold rounded-lg shadow-lg hover:scale-105 transition-all duration-200 cursor-pointer flex items-center justify-center space-x-2",
              disabled: isLoading,
              children: [
                /* @__PURE__ */ jsx("span", { children: "Verify & Login" }),
                /* @__PURE__ */ jsx(FiCheck, { className: "w-5 h-5 ml-2 text-[#230735]" })
              ]
            }
          ),
          /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: handleResendOtp,
              className: "w-full text-purple-300 text-sm hover:text-yellow-400 transition-colors duration-200 underline decoration-dotted underline-offset-4 mt-2",
              disabled: isLoading,
              children: [
                "Didn't receive OTP? ",
                /* @__PURE__ */ jsx("span", { className: "font-semibold", children: "Resend" })
              ]
            }
          )
        ] }),
        message && /* @__PURE__ */ jsx("div", { className: "mt-6 text-center text-yellow-300 font-semibold text-base drop-shadow-lg", children: message })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "mt-8 text-center", children: /* @__PURE__ */ jsxs("p", { className: "text-gray-300 text-xs", children: [
        "By continuing, you agree to our",
        " ",
        /* @__PURE__ */ jsx("a", { href: "#", className: "text-yellow-400 hover:text-yellow-300 underline transition-colors", children: "Terms of Service" }),
        " ",
        "and",
        " ",
        /* @__PURE__ */ jsx("a", { href: "#", className: "text-yellow-400 hover:text-yellow-300 underline transition-colors", children: "Privacy Policy" })
      ] }) })
    ] })
  ] });
};
const login = UNSAFE_withComponentProps(function PricingPage3() {
  var _a;
  const url = useLocation();
  const section = (_a = url == null ? void 0 : url.pathname) == null ? void 0 : _a.split("/")[1];
  console.log("route: ", section);
  switch (section) {
    case "login":
      return /* @__PURE__ */ jsx(Login, {});
    default:
      return /* @__PURE__ */ jsx("div", {
        children: "Section not found"
      });
  }
});
const route5 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: login
}, Symbol.toStringTag, { value: "Module" }));
const KundliPage = ({ profile_id }) => {
  var _a, _b;
  const [kundliHtml, setKundliHtml] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);
  const location = useLocation();
  const autoGenerate = (_a = location.state) == null ? void 0 : _a.autoGenerate;
  const effectiveProfileId = profile_id || ((_b = location.state) == null ? void 0 : _b.profile_id);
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
    } catch (err) {
      setError(err.message);
      setKundliHtml("");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (autoGenerate && effectiveProfileId && !generated) {
      handleGenerate();
    }
  }, [autoGenerate, profile_id, generated]);
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-gradient-to-br from-[#230735] to-[#11001C] p-4", children: /* @__PURE__ */ jsxs("div", { className: "max-w-4xl mx-auto bg-white/10 rounded-xl shadow-xl p-6 mt-8", children: [
    /* @__PURE__ */ jsx("h2", { className: "text-2xl font-bold text-yellow-400 mb-4 text-center", children: "Your Kundli" }),
    !generated && !loading && /* @__PURE__ */ jsx("div", { className: "text-center mb-6", children: /* @__PURE__ */ jsx(
      "button",
      {
        onClick: handleGenerate,
        className: "px-6 py-3 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-lg shadow-lg transition-all duration-300 disabled:opacity-50 cursor-pointer",
        children: "Generate Kundli"
      }
    ) }),
    loading && /* @__PURE__ */ jsx("div", { className: "text-center text-white", children: "Generating..." }),
    error && /* @__PURE__ */ jsx("div", { className: "text-center text-red-400 font-semibold mb-4", children: error }),
    kundliHtml && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("div", { className: "kundli-html", dangerouslySetInnerHTML: { __html: kundliHtml } }),
      /* @__PURE__ */ jsx("div", { className: "text-center mt-4", children: /* @__PURE__ */ jsx(
        "button",
        {
          onClick: handleGenerate,
          disabled: loading || !effectiveProfileId,
          className: "px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg shadow-lg transition-all duration-300",
          children: "Regenerate Kundli"
        }
      ) })
    ] }),
    !loading && !error && generated && !kundliHtml && /* @__PURE__ */ jsx("div", { className: "text-center text-gray-300", children: "No kundli data available." })
  ] }) });
};
const kundli = UNSAFE_withComponentProps(function PricingPage4() {
  var _a;
  const url = useLocation();
  const section = (_a = url == null ? void 0 : url.pathname) == null ? void 0 : _a.split("/")[1];
  console.log("route: ", section);
  switch (section) {
    case "kundli":
      return /* @__PURE__ */ jsx(KundliPage, {});
    default:
      return /* @__PURE__ */ jsx("div", {
        children: "Section not found"
      });
  }
});
const route6 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: kundli
}, Symbol.toStringTag, { value: "Module" }));
const serverManifest = { "entry": { "module": "/assets/entry.client-i0AS3iqZ.js", "imports": ["/assets/chunk-PVWAREVJ-B36RnITS.js"], "css": [] }, "routes": { "root": { "id": "root", "parentId": void 0, "path": "", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasErrorBoundary": true, "module": "/assets/root-CnAEzImK.js", "imports": ["/assets/chunk-PVWAREVJ-B36RnITS.js"], "css": ["/assets/root-CpoSbm-y.css"], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "routes/home": { "id": "routes/home", "parentId": "root", "path": void 0, "index": true, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasErrorBoundary": false, "module": "/assets/home-DcWE5nx3.js", "imports": ["/assets/chunk-PVWAREVJ-B36RnITS.js", "/assets/style-DNCxlW8i.js", "/assets/api-KFQPgBb2.js", "/assets/Footer-kaTdFZ1b.js"], "css": ["/assets/style-DpsRipQV.css"], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "routes/pricing": { "id": "routes/pricing", "parentId": "root", "path": "pricing", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasErrorBoundary": false, "module": "/assets/pricing-B6gbbwU6.js", "imports": ["/assets/chunk-PVWAREVJ-B36RnITS.js", "/assets/Footer-kaTdFZ1b.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "routes/pdf": { "id": "routes/pdf", "parentId": "root", "path": "pdf", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": true, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasErrorBoundary": false, "module": "/assets/pdf-l0sNRNKZ.js", "imports": [], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "routes/about": { "id": "routes/about", "parentId": "root", "path": "about", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasErrorBoundary": false, "module": "/assets/about-l-1nc8ew.js", "imports": ["/assets/chunk-PVWAREVJ-B36RnITS.js", "/assets/Footer-kaTdFZ1b.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "routes/login": { "id": "routes/login", "parentId": "root", "path": "login", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasErrorBoundary": false, "module": "/assets/login-DLqCcU3k.js", "imports": ["/assets/chunk-PVWAREVJ-B36RnITS.js", "/assets/style-DNCxlW8i.js", "/assets/api-KFQPgBb2.js"], "css": ["/assets/style-DpsRipQV.css"], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "routes/kundli": { "id": "routes/kundli", "parentId": "root", "path": "kundli", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasErrorBoundary": false, "module": "/assets/kundli-BBsqPohe.js", "imports": ["/assets/chunk-PVWAREVJ-B36RnITS.js", "/assets/api-KFQPgBb2.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 } }, "url": "/assets/manifest-e9c252d7.js", "version": "e9c252d7", "sri": void 0 };
const assetsBuildDirectory = "build\\client";
const basename = "/";
const future = { "unstable_middleware": false, "unstable_optimizeDeps": false, "unstable_splitRouteModules": false, "unstable_subResourceIntegrity": false, "unstable_viteEnvironmentApi": false };
const ssr = true;
const isSpaMode = false;
const prerender = [];
const routeDiscovery = { "mode": "lazy", "manifestPath": "/__manifest" };
const publicPath = "/";
const entry = { module: entryServer };
const routes = {
  "root": {
    id: "root",
    parentId: void 0,
    path: "",
    index: void 0,
    caseSensitive: void 0,
    module: route0
  },
  "routes/home": {
    id: "routes/home",
    parentId: "root",
    path: void 0,
    index: true,
    caseSensitive: void 0,
    module: route1
  },
  "routes/pricing": {
    id: "routes/pricing",
    parentId: "root",
    path: "pricing",
    index: void 0,
    caseSensitive: void 0,
    module: route2
  },
  "routes/pdf": {
    id: "routes/pdf",
    parentId: "root",
    path: "pdf",
    index: void 0,
    caseSensitive: void 0,
    module: route3
  },
  "routes/about": {
    id: "routes/about",
    parentId: "root",
    path: "about",
    index: void 0,
    caseSensitive: void 0,
    module: route4
  },
  "routes/login": {
    id: "routes/login",
    parentId: "root",
    path: "login",
    index: void 0,
    caseSensitive: void 0,
    module: route5
  },
  "routes/kundli": {
    id: "routes/kundli",
    parentId: "root",
    path: "kundli",
    index: void 0,
    caseSensitive: void 0,
    module: route6
  }
};
export {
  serverManifest as assets,
  assetsBuildDirectory,
  basename,
  entry,
  future,
  isSpaMode,
  prerender,
  publicPath,
  routeDiscovery,
  routes,
  ssr
};
