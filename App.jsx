import { useEffect, useMemo, useState } from "react";

import logo from "./assets/logo.jpg";
import heroImg from "./assets/hero.jpg";
import aboutImg from "./assets/about.jpg";
import dashboardImg from "./assets/dashboard.jpg";
import reportImg from "./assets/report.jpg";
import womenImg from "./assets/women.jpg";
import driverImg from "./assets/driver.jpg";

import womenCard from "./assets/women-card.jpg";
import driverCard from "./assets/driver-card.jpg";
import rescueCard from "./assets/rescue-card.jpg";
import adoptionCard from "./assets/adoption-card.jpg";

import dog1 from "./assets/dog1.jpg";
import dog2 from "./assets/dog2.jpg";
import dog3 from "./assets/dog3.jpg";
import dog4 from "./assets/dog4.jpg";

const API_AUTH = "http://localhost:5000/api/auth";
const API_CONTACTS = "http://localhost:5000/api/contacts";
const API_ALERTS = "http://localhost:5000/api/alerts";
const API_STATS = "http://localhost:5000/api/stats";
const API_DRIVERS = "http://localhost:5000/api/drivers";
const API_REPORTS = "http://localhost:5000/api/reports";
const API_REVIEWS = "http://localhost:5000/api/reviews";

const CURRENT_USER_KEY = "safepaw_current_user";
const TOKEN_KEY = "safepaw_token";

const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());

const isValidPhone = (phone) =>
  /^[6-9]\d{9}$/.test(String(phone || "").trim());

const isValidName = (name) =>
  /^[A-Za-z ]{2,50}$/.test(String(name || "").trim());

const isValidDLNumber = (dl) =>
  /^[A-Z]{2}[0-9]{2}[0-9]{11}$/.test(String(dl || "").trim().toUpperCase());

const isValidVehicleNumber = (vehicle) =>
  /^[A-Z]{2}[0-9]{1,2}[A-Z]{1,3}[0-9]{1,4}$/.test(
    String(vehicle || "").trim().toUpperCase().replace(/\s+/g, "")
  );

const emptyContact = {
  name: "",
  phone: "",
  email: "",
};

const baseReviews = [
  {
    name: "Priya S",
    role: "Student User",
    text: "SafePaw gives peace of mind with SOS alerts and emergency location sharing.",
    rating: 5,
  },
  {
    name: "Rakesh K",
    role: "Daily Driver",
    text: "The dog-zone warning feature is useful for safer driving in sensitive areas.",
    rating: 5,
  },
  {
    name: "Anjali R",
    role: "Volunteer",
    text: "The platform idea is meaningful because it supports both people and animals.",
    rating: 4,
  },
];

const dogZones = [
  { name: "Main Road", lat: 12.9983, lng: 76.1049 },
  { name: "School Circle", lat: 12.9995, lng: 76.1060 },
  { name: "Market Junction", lat: 13.0002, lng: 76.1037 },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const raw = localStorage.getItem(CURRENT_USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [signupData, setSignupData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const [signupMessage, setSignupMessage] = useState("");
  const [loginMessage, setLoginMessage] = useState("");
  const [authMessage, setAuthMessage] = useState("");

  const [sosMessage, setSosMessage] = useState("");
  const [driverMessage, setDriverMessage] = useState("");
  const [reportMessage, setReportMessage] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");
  const [adoptionMessage, setAdoptionMessage] = useState("");
  const [adoptionReply, setAdoptionReply] = useState("");
  const [driverLocationMessage, setDriverLocationMessage] = useState("");
  const [womenLocationMessage, setWomenLocationMessage] = useState("");
  const [contactsMessage, setContactsMessage] = useState("");

  const [trustedContacts, setTrustedContacts] = useState([emptyContact]);

  const [reportForm, setReportForm] = useState({
    reporterName: "",
    phone: "",
    reportYear: new Date().getFullYear().toString(),
    reportType: "",
    dogType: "",
    petName: "",
    ownerNumber: "",
    location: "",
    description: "",
  });

  const [reviewForm, setReviewForm] = useState({
    name: "",
    rating: "5",
    text: "",
  });

  const [adoptionForm, setAdoptionForm] = useState({
    fullName: "",
    phone: "",
    dogName: "",
    dogAge: "",
    address: "",
    reason: "",
  });

  const [selectedAdoptionDog, setSelectedAdoptionDog] = useState(null);

  const [liveStats, setLiveStats] = useState({
    totalUsers: 0,
    totalContacts: 0,
    totalAlerts: 0,
    sosAlerts: 0,
    dangerAlerts: 0,
    safeMessages: 0,
    lowBatteryAlerts: 0,
    totalDrivers: 0,
    totalReports: 0,
    totalReviews: 0,
    fiveStar: 0,
    fourStar: 0,
    threeStar: 0,
    twoStar: 0,
    oneStar: 0,
    averageRating: 0,
  });

  const [dashboardData, setDashboardData] = useState({
    myContacts: 0,
    myAlerts: 0,
    myReports: 0,
    myLastAlertType: "No alerts yet",
    myRecentActivity: [],
  });

  const [womenLastLocation, setWomenLastLocation] = useState(null);
  const [womenCurrentLocation, setWomenCurrentLocation] = useState(null);
  const [reportLiveLocation, setReportLiveLocation] = useState(null);
  const [driverCurrentLocation, setDriverCurrentLocation] = useState(null);
  const [activeDogZone, setActiveDogZone] = useState("");

  const [driverForm, setDriverForm] = useState({
    fullName: "",
    mobileNumber: "",
    dlNumber: "",
    vehicleNumber: "",
  });

  const [driverProfile, setDriverProfile] = useState(null);

  const [reportStatusInfo, setReportStatusInfo] = useState({
    reportId: "",
    status: "",
    eta: "",
  });

  const [allReviews, setAllReviews] = useState([]);

  const token = localStorage.getItem(TOKEN_KEY);

  const stats = useMemo(
    () => [
      { label: "Users Registered", value: `${liveStats.totalUsers}+` },
      { label: "Trusted Contacts Saved", value: `${liveStats.totalContacts}+` },
      { label: "Safety Alerts Sent", value: `${liveStats.totalAlerts}+` },
      { label: "SOS Alerts", value: `${liveStats.sosAlerts}+` },
      { label: "Danger Alerts", value: `${liveStats.dangerAlerts}+` },
      { label: "Safe Messages", value: `${liveStats.safeMessages}+` },
      { label: "Reports Submitted", value: `${liveStats.totalReports}+` },
      { label: "Driver Registrations", value: `${liveStats.totalDrivers}+` },
      { label: "Reviews Received", value: `${liveStats.totalReviews}+` },
    ],
    [liveStats]
  );

  const satisfactionStats = useMemo(() => {
    const total = liveStats.totalReviews || 0;

    if (total === 0) {
      return { excellent: 0, good: 0, average: 0 };
    }

    return {
      excellent: Math.round(
        ((liveStats.fiveStar + liveStats.fourStar) / total) * 100
      ),
      good: Math.round((liveStats.threeStar / total) * 100),
      average: Math.round(
        ((liveStats.twoStar + liveStats.oneStar) / total) * 100
      ),
    };
  }, [liveStats]);

  const homeCards = [
    {
      title: "Women Safety",
      text: "SOS alerts, danger message, trusted contacts, safe message, and location sharing.",
      image: womenCard,
    },
    {
      title: "Driver Alert",
      text: "Dog-zone awareness, guidance alerts, and safer road visibility.",
      image: driverCard,
    },
    {
      title: "Dog Rescue",
      text: "Emergency reporting and support for injured and stray dogs.",
      image: rescueCard,
    },
    {
      title: "Adoption Support",
      text: "Verified adoption request flow with veterinary registration support.",
      image: adoptionCard,
    },
  ];

  const adoptionDogs = [
    {
      name: "Brownie",
      age: "2 Years",
      health: "Street Dog • Vaccinated",
      image: dog1,
    },
    {
      name: "Chinnu",
      age: "1.5 Years",
      health: "Street Dog • Friendly",
      image: dog2,
    },
    {
      name: "Milo",
      age: "1 Year",
      health: "Healthy • Adoption Ready",
      image: dog3,
    },
    {
      name: "Bruno",
      age: "2.5 Years",
      health: "Calm • Vet Checked",
      image: dog4,
    },
  ];

  useEffect(() => {
    fetchStats();
    fetchReviews();
  }, []);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser && token) {
      fetchContacts();
      fetchDashboard();
      fetchDriverProfile();
    } else {
      setTrustedContacts([emptyContact]);
      setDashboardData({
        myContacts: 0,
        myAlerts: 0,
        myReports: 0,
        myLastAlertType: "No alerts yet",
        myRecentActivity: [],
      });
      setDriverProfile(null);
      setDriverForm({
        fullName: "",
        mobileNumber: "",
        dlNumber: "",
        vehicleNumber: "",
      });
    }
  }, [currentUser, token]);

  useEffect(() => {
    if (!currentUser) {
      setReportForm((prev) => ({
        ...prev,
        reporterName: "",
        phone: "",
        reportYear: new Date().getFullYear().toString(),
      }));
      return;
    }

    setReportForm((prev) => ({
      ...prev,
      reporterName: currentUser.name || prev.reporterName,
      phone: currentUser.phone || prev.phone,
      reportYear: new Date().getFullYear().toString(),
    }));

    setAdoptionForm((prev) => ({
      ...prev,
      fullName: currentUser.name || prev.fullName,
      phone: currentUser.phone || prev.phone,
    }));

    setReviewForm((prev) => ({
      ...prev,
      name: currentUser.name || prev.name,
    }));
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser || activeTab !== "driver" || !navigator.geolocation) return;

    let lastZone = "";

    const getDistanceMeters = (lat1, lon1, lat2, lon2) => {
      const R = 6371000;
      const toRad = (v) => (v * Math.PI) / 180;
      const dLat = toRad(lat2 - lat1);
      const dLon = toRad(lon2 - lon1);

      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) *
          Math.cos(toRad(lat2)) *
          Math.sin(dLon / 2) *
          Math.sin(dLon / 2);

      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c;
    };

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        const location = {
          latitude,
          longitude,
          link: `https://www.google.com/maps?q=${latitude},${longitude}`,
        };

        setDriverCurrentLocation(location);

        for (const zone of dogZones) {
          const distance = getDistanceMeters(latitude, longitude, zone.lat, zone.lng);

          if (distance < 200) {
            setActiveDogZone(zone.name);

            if (lastZone !== zone.name) {
              speakText(
                `Warning. You are entering ${zone.name}. Please slow down and watch for dogs.`
              );
              setDriverMessage(
                `Automatic warning triggered near ${zone.name}. Please drive carefully.`
              );
              lastZone = zone.name;
            }
            return;
          }
        }

        setActiveDogZone("");
        lastZone = "";
      },
      () => {},
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 10000,
      }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [currentUser, activeTab, voiceEnabled]);

  const getAuthHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY)}`,
  });

  const clearMessages = () => {
    setAuthMessage("");
    setSignupMessage("");
    setLoginMessage("");
    setSosMessage("");
    setDriverMessage("");
    setReportMessage("");
    setReviewMessage("");
    setAdoptionMessage("");
    setAdoptionReply("");
    setDriverLocationMessage("");
    setWomenLocationMessage("");
    setContactsMessage("");
  };

  const switchTab = (tab) => {
    clearMessages();
    setActiveTab(tab);
    setMenuOpen(false);
  };

  const requireLogin = (featureName) => {
    setAuthMessage(`${featureName} requires signup/login to continue.`);
    setActiveTab("login");
  };

  const speakText = (text) => {
    if (!voiceEnabled || !window.speechSynthesis) return;

    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();

    const femaleVoice =
      voices.find(
        (v) =>
          v.name.toLowerCase().includes("zira") ||
          v.name.toLowerCase().includes("samantha") ||
          v.name.toLowerCase().includes("female")
      ) || voices[0];

    if (femaleVoice) utterance.voice = femaleVoice;
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  const openWhatsApp = (message) => {
    const phone = "919901197837";
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
  };

  const fetchStats = async () => {
    try {
      const response = await fetch(API_STATS);
      const data = await response.json();
      if (response.ok) {
        setLiveStats(data);
      }
    } catch {}
  };

  const fetchDashboard = async () => {
    try {
      const response = await fetch(`${API_STATS}/dashboard`, {
        headers: getAuthHeaders(),
      });
      const data = await response.json();

      if (response.ok) {
        setDashboardData(data);
      }
    } catch {}
  };

  const fetchContacts = async () => {
    try {
      const response = await fetch(API_CONTACTS, {
        headers: getAuthHeaders(),
      });
      const data = await response.json();

      if (response.ok && Array.isArray(data.contacts) && data.contacts.length > 0) {
        setTrustedContacts(
          data.contacts.map((contact) => ({
            name: contact.name || "",
            phone: contact.phone || "",
            email: contact.email || "",
          }))
        );
      } else {
        setTrustedContacts([emptyContact]);
      }
    } catch {
      setTrustedContacts([emptyContact]);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await fetch(API_REVIEWS);
      const data = await response.json();
      if (response.ok) {
        setAllReviews(data.reviews || []);
      }
    } catch {}
  };

  const fetchDriverProfile = async () => {
    if (!currentUser || !token) return;

    try {
      const response = await fetch(`${API_DRIVERS}/me`, {
        headers: getAuthHeaders(),
      });
      const data = await response.json();

      if (response.ok && data.driver) {
        setDriverProfile(data.driver);
        setDriverForm({
          fullName: data.driver.fullName || "",
          mobileNumber: data.driver.mobileNumber || "",
          dlNumber: data.driver.dlNumber || "",
          vehicleNumber: data.driver.vehicleNumber || "",
        });
      }
    } catch {}
  };

  const handleSignup = async () => {
    clearMessages();

    const { name, email, phone, password } = signupData;

    if (!isValidName(name)) {
      setSignupMessage(
        "Please enter a valid full name using only letters and spaces."
      );
      return;
    }
    if (!isValidEmail(email)) {
      setSignupMessage("Please enter a valid email address.");
      return;
    }
    if (!isValidPhone(phone)) {
      setSignupMessage("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (password.trim().length < 6) {
      setSignupMessage("Password must be at least 6 characters.");
      return;
    }

    try {
      const response = await fetch(`${API_AUTH}/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password: password.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setSignupMessage(data.message || "Signup failed.");
        return;
      }

      localStorage.setItem(TOKEN_KEY, data.token);
      setCurrentUser(data.user);

      setSignupData({
        name: "",
        email: "",
        phone: "",
        password: "",
      });

      setSignupMessage("Signup successful. You are now logged in.");
      setActiveTab("women");
      fetchStats();
    } catch {
      setSignupMessage("Cannot connect to backend server.");
    }
  };

  const handleLogin = async () => {
    clearMessages();

    const { email, password } = loginData;

    if (!isValidEmail(email)) {
      setLoginMessage("Please enter a valid email address.");
      return;
    }
    if (!password.trim()) {
      setLoginMessage("Please enter your password.");
      return;
    }

    try {
      const response = await fetch(`${API_AUTH}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setLoginMessage(data.message || "Login failed.");
        return;
      }

      localStorage.setItem(TOKEN_KEY, data.token);
      setCurrentUser(data.user);

      setLoginData({ email: "", password: "" });
      setLoginMessage("Login successful.");
      setActiveTab("women");
      fetchStats();
    } catch {
      setLoginMessage("Cannot connect to backend server.");
    }
  };

  const handleLogout = () => {
    clearMessages();
    setCurrentUser(null);
    setTrustedContacts([emptyContact]);
    setWomenLastLocation(null);
    setWomenCurrentLocation(null);
    setReportLiveLocation(null);
    setDriverCurrentLocation(null);
    setActiveDogZone("");
    setSelectedAdoptionDog(null);
    localStorage.removeItem(CURRENT_USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    setAuthMessage("Logged out successfully.");
    setActiveTab("home");
  };

  const addContact = () => {
    if (!currentUser) {
      requireLogin("Trusted contacts");
      return;
    }
    setTrustedContacts((prev) => [...prev, { ...emptyContact }]);
  };

  const updateContact = (index, field, value) => {
    if (!currentUser) return;

    const finalValue =
      field === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value;

    setTrustedContacts((prev) =>
      prev.map((contact, i) =>
        i === index ? { ...contact, [field]: finalValue } : contact
      )
    );
  };

  const removeContact = (index) => {
    if (!currentUser) return;
    setTrustedContacts((prev) => {
      const updated = prev.filter((_, i) => i !== index);
      return updated.length > 0 ? updated : [{ ...emptyContact }];
    });
  };

  const saveContacts = async () => {
    if (!currentUser) {
      requireLogin("Trusted contacts");
      return;
    }

    const filtered = trustedContacts.filter(
      (c) =>
        isValidName(c.name) &&
        isValidPhone(c.phone) &&
        (!c.email.trim() || isValidEmail(c.email))
    );

    if (filtered.length === 0) {
      setContactsMessage(
        "Please enter at least one valid contact with name, 10-digit Indian mobile number, and optional valid email."
      );
      return;
    }

    try {
      const response = await fetch(API_CONTACTS, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ contacts: filtered }),
      });

      const data = await response.json();

      if (!response.ok) {
        setContactsMessage(data.message || "Failed to save contacts.");
        return;
      }

      setTrustedContacts(
        data.contacts.map((contact) => ({
          name: contact.name || "",
          phone: contact.phone || "",
          email: contact.email || "",
        }))
      );

      setContactsMessage("Trusted contacts saved successfully.");
      fetchStats();
      fetchDashboard();
    } catch {
      setContactsMessage("Cannot connect to backend server.");
    }
  };

  const getLocationObject = () =>
    new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve(null);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const latitude = position.coords.latitude;
          const longitude = position.coords.longitude;
          const link = `https://www.google.com/maps?q=${latitude},${longitude}`;
          resolve({
            latitude,
            longitude,
            link,
          });
        },
        () => resolve(null),
        {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 10000,
        }
      );
    });

  const getCurrentLocation = async (type) => {
    if (!currentUser) {
      requireLogin(type === "women" ? "Women Safety location" : "Driver Alert location");
      return;
    }

    const location = await getLocationObject();

    if (!location) {
      const fallbackMessage =
        type === "women"
          ? "Unable to fetch live location right now. Please allow location permission."
          : "Unable to fetch driver GPS guidance right now. Please allow location permission.";
      if (type === "women") setWomenLocationMessage(fallbackMessage);
      else setDriverLocationMessage(fallbackMessage);
      return;
    }

    if (type === "women") {
      setWomenLastLocation(womenCurrentLocation);
      setWomenCurrentLocation(location);
      setWomenLocationMessage(
        `Location shared successfully. Parents can now ask: Are you okay? ${location.link}`
      );

      openWhatsApp(`SafePaw Women Safety Update:
Location shared successfully.
Current location: ${location.link}
Please check immediately.`);
    } else {
      setDriverCurrentLocation(location);
      setDriverLocationMessage(
        `GPS guidance opened successfully. Drive slowly and watch for dogs. ${location.link}`
      );

      openWhatsApp(`SafePaw Driver Alert:
Current driver location shared.
GPS link: ${location.link}
Please guide carefully near dog-sensitive areas.`);
    }
  };

  const sendWomenAlert = async (type) => {
    if (!currentUser) {
      requireLogin(`${type} alert`);
      return;
    }

    const location = await getLocationObject();

    if (location) {
      setWomenLastLocation(womenCurrentLocation);
      setWomenCurrentLocation(location);
      setWomenLocationMessage(`Latest location captured successfully: ${location.link}`);
    } else {
      setWomenLocationMessage("Location permission denied or unavailable.");
    }

    const messageMap = {
      SOS: `Emergency! I need help. My current location is ${location?.link || "not available"}`,
      DANGER: `I feel unsafe. Please check on me immediately. My location is ${location?.link || "not available"}`,
      SAFE: `I am safe now. My latest location is ${location?.link || "not available"}`,
      LOW_BATTERY: `My phone battery is low. This is my last known location ${location?.link || "not available"}`,
    };

    try {
      const response = await fetch(API_ALERTS, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          type,
          message: messageMap[type],
          location,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setSosMessage(data.message || "Alert sending failed.");
        return;
      }

      openWhatsApp(`SafePaw ${type} Alert:
${messageMap[type]}
Parent guidance:
- Are you okay?
- Reply with status
- Stay safe, we are coming`);

      if (type === "SOS") {
        setSosMessage(
          "SOS alert sent successfully. Guardian notified by email and WhatsApp."
        );
        speakText("Emergency alert sent. Please stay safe.");
      } else if (type === "DANGER") {
        setSosMessage("Danger alert sent successfully. Guardian notified.");
        speakText("Danger alert sent.");
      } else if (type === "SAFE") {
        setSosMessage("Safe message sent successfully.");
        speakText("Safe message shared.");
      } else {
        setSosMessage("Low battery alert sent successfully.");
        speakText("Low battery alert shared.");
      }

      fetchStats();
      fetchDashboard();
    } catch {
      setSosMessage("Cannot connect to backend server.");
    }
  };

  const handleSOS = () => sendWomenAlert("SOS");
  const handleDanger = () => sendWomenAlert("DANGER");
  const handleSafe = () => sendWomenAlert("SAFE");
  const handleLowBattery = () => sendWomenAlert("LOW_BATTERY");

  const registerDriver = async () => {
    if (!currentUser) {
      requireLogin("Driver registration");
      return;
    }

    const { fullName, mobileNumber, dlNumber, vehicleNumber } = driverForm;

    if (!isValidName(fullName)) {
      setDriverMessage("Please enter a valid driver full name.");
      return;
    }

    if (!isValidPhone(mobileNumber)) {
      setDriverMessage("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (!isValidDLNumber(dlNumber)) {
      setDriverMessage("Please enter a valid DL number. Example: KA0120231234567");
      return;
    }

    if (!isValidVehicleNumber(vehicleNumber)) {
      setDriverMessage("Please enter a valid vehicle number. Example: KA03AB1234");
      return;
    }

    try {
      const response = await fetch(`${API_DRIVERS}/register`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          fullName: fullName.trim(),
          mobileNumber: mobileNumber.trim(),
          dlNumber: dlNumber.trim().toUpperCase(),
          vehicleNumber: vehicleNumber.trim().toUpperCase().replace(/\s+/g, ""),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setDriverMessage(data.message || "Driver registration failed.");
        return;
      }

      setDriverProfile(data.driver);
      setDriverMessage(data.message || "Driver registered successfully.");

      openWhatsApp(`SafePaw Driver Registration:
Name: ${fullName}
Mobile: ${mobileNumber}
DL Number: ${dlNumber.trim().toUpperCase()}
Vehicle Number: ${vehicleNumber.trim().toUpperCase().replace(/\s+/g, "")}
Registration successful.`);

      fetchStats();
      fetchDriverProfile();
    } catch {
      setDriverMessage("Cannot connect to backend server.");
    }
  };

  const triggerDriverWarning = async () => {
    if (!currentUser) {
      requireLogin("Driver warning");
      return;
    }

    const location = await getLocationObject();
    if (location) {
      setDriverCurrentLocation(location);
    }

    try {
      const response = await fetch(`${API_DRIVERS}/warning`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ location }),
      });

      const data = await response.json();

      if (!response.ok) {
        setDriverMessage(data.message || "Unable to trigger driver warning.");
        return;
      }

      const msg = `Slow down. Dogs are near ${data.dogZone}. Warning count: ${data.warningCount}`;
      setDriverMessage(msg);
      setActiveDogZone(data.dogZone);

      speakText("Warning. Dog-sensitive zone ahead. Please slow down and drive carefully.");

      openWhatsApp(`SafePaw Driver Warning:
Dog-sensitive zone: ${data.dogZone}
Warning count: ${data.warningCount}
Current location: ${location?.link || "Not available"}
Guidance: slow down and watch for dogs.`);

      fetchDriverProfile();
      fetchStats();
    } catch {
      setDriverMessage("Cannot connect to backend server.");
    }
  };

  const handleDriverAlert = async () => {
    await triggerDriverWarning();
  };

  const captureReportLocation = async () => {
    const location = await getLocationObject();

    if (!location) {
      setReportMessage("Unable to fetch report live location.");
      return;
    }

    setReportLiveLocation(location);
    setReportMessage(`Live report location captured successfully: ${location.link}`);
  };

  const submitReportToBackend = async () => {
    if (!isValidName(reportForm.reporterName)) {
      setReportMessage("Please enter a valid reporter name.");
      return;
    }
    if (!isValidPhone(reportForm.phone)) {
      setReportMessage("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (!reportForm.reportType) {
      setReportMessage("Please choose report type.");
      return;
    }
    if (!reportForm.location.trim()) {
      setReportMessage("Please enter report location.");
      return;
    }
    if (!reportForm.description.trim()) {
      setReportMessage("Please describe the issue.");
      return;
    }
    if (reportForm.ownerNumber.trim() && !isValidPhone(reportForm.ownerNumber)) {
      setReportMessage("Owner number must be a valid 10-digit Indian mobile number.");
      return;
    }

    try {
      const response = await fetch(API_REPORTS, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...reportForm,
          liveLocation: reportLiveLocation,
          userId: currentUser?.id || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setReportMessage(data.message || "Report submission failed.");
        return;
      }

      openWhatsApp(`SafePaw Report Submitted
Report ID: ${data.report.reportId}
Reporter: ${reportForm.reporterName}
Phone: ${reportForm.phone}
Year: ${reportForm.reportYear}
Type: ${reportForm.reportType}
Location: ${reportLiveLocation?.link || reportForm.location}
Description: ${reportForm.description}

Team feedback:
Status: ${data.report.status}
ETA: ${data.report.eta}
We are checking and may reach within 10 minutes.`);

      setReportMessage(
        "Report submitted successfully. Team is checking and may reach within 10 minutes."
      );
      setReportStatusInfo({
        reportId: data.report.reportId,
        status: data.report.status,
        eta: data.report.eta,
      });

      setReportForm({
        reporterName: currentUser?.name || "",
        phone: currentUser?.phone || "",
        reportYear: new Date().getFullYear().toString(),
        reportType: "",
        dogType: "",
        petName: "",
        ownerNumber: "",
        location: "",
        description: "",
      });

      setReportLiveLocation(null);
      fetchStats();
    } catch {
      setReportMessage("Cannot connect to backend server.");
    }
  };

  const submitReviewToBackend = async () => {
    if (!isValidName(reviewForm.name)) {
      setReviewMessage("Please enter a valid name.");
      return;
    }
    if (!reviewForm.text.trim()) {
      setReviewMessage("Please write your feedback.");
      return;
    }

    try {
      const response = await fetch(API_REVIEWS, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: reviewForm.name,
          rating: reviewForm.rating,
          text: reviewForm.text,
          userId: currentUser?.id || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setReviewMessage(data.message || "Review submission failed.");
        return;
      }

      setReviewMessage("Thank you. Your review has been submitted.");
      setReviewForm({
        name: currentUser?.name || "",
        rating: "5",
        text: "",
      });
      fetchReviews();
      fetchStats();
    } catch {
      setReviewMessage("Cannot connect to backend server.");
    }
  };

  const handleApplyAdoption = (dog) => {
    setSelectedAdoptionDog(dog);
    setAdoptionForm((prev) => ({
      ...prev,
      fullName: currentUser?.name || prev.fullName,
      phone: currentUser?.phone || prev.phone,
      dogName: dog.name,
      dogAge: dog.age,
      reason:
        prev.reason.trim() ||
        `I want to adopt ${dog.name}, age ${dog.age}. I will take good care.`,
    }));
    setAdoptionMessage(`${dog.name} selected successfully for adoption.`);
    setAdoptionReply("");
  };

  const submitAdoption = () => {
    if (!currentUser) {
      requireLogin("Adoption registration");
      return;
    }
    if (!isValidName(adoptionForm.fullName)) {
      setAdoptionMessage("Please enter a valid full name.");
      return;
    }
    if (!isValidPhone(adoptionForm.phone)) {
      setAdoptionMessage("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (!adoptionForm.dogName.trim()) {
      setAdoptionMessage("Please enter dog name.");
      return;
    }
    if (!adoptionForm.address.trim()) {
      setAdoptionMessage("Please enter address.");
      return;
    }
    if (!adoptionForm.reason.trim()) {
      setAdoptionMessage("Please enter reason for adoption.");
      return;
    }

    openWhatsApp(`SafePaw Adoption Request
Name: ${adoptionForm.fullName}
Phone: ${adoptionForm.phone}
Dog Name: ${adoptionForm.dogName}
Dog Age: ${adoptionForm.dogAge || "Not mentioned"}
Address: ${adoptionForm.address}
Reason: ${adoptionForm.reason}

Please contact me regarding adoption.`);

    setAdoptionReply("Thank you. Our team will contact you soon regarding adoption.");
    setAdoptionMessage(
      "Adoption request sent successfully. WhatsApp opened and team notification prepared."
    );

    setAdoptionForm({
      fullName: currentUser?.name || "",
      phone: currentUser?.phone || "",
      dogName: "",
      dogAge: "",
      address: "",
      reason: "",
    });
    setSelectedAdoptionDog(null);
  };

  const navItems = [
    ["home", "Home"],
    ["dashboard", "Dashboard"],
    ["women", "Women Safety"],
    ["driver", "Driver Alert"],
    ["report", "Report"],
    ["adoption", "Adoption"],
    ["statistics", "Statistics"],
    ["reviews", "Reviews"],
  ];

  const mergedReviews =
    allReviews.length > 0
      ? allReviews
      : baseReviews.map((item, index) => ({ ...item, _id: `base-${index}` }));

  return (
    <div className="app-shell">
      <header className="navbar">
        <div className="brand" onClick={() => switchTab("home")}>
          <img src={logo} alt="SafePaw Logo" className="brand-logo" />
          <div>
            <h1>SafePaw</h1>
            <p>Women Safety & Dog Rescue Platform</p>
          </div>
        </div>

        <button className="mobile-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
          ☰
        </button>

        <nav className={`nav-links ${menuOpen ? "show-menu" : ""}`}>
          {navItems.map(([key, label]) => (
            <button
              key={key}
              className={activeTab === key ? "nav-btn active" : "nav-btn"}
              onClick={() => switchTab(key)}
            >
              {label}
            </button>
          ))}

          {!currentUser ? (
            <>
              <button className="nav-btn" onClick={() => switchTab("signup")}>
                Signup
              </button>
              <button className="nav-btn" onClick={() => switchTab("login")}>
                Login
              </button>
            </>
          ) : (
            <button className="nav-btn logout-btn" onClick={handleLogout}>
              Logout
            </button>
          )}
        </nav>
      </header>

      <div className="ticker blue">
        <div className="ticker-track">
          <span>💙 SafePaw supports women safety</span>
          <span>🟢 Dog rescue and adoption care</span>
          <span>🔴 Driver alert for safer roads</span>
          <span>💙 Future AI-ready safety platform</span>
          <span>🟢 Smart emergency support</span>
          <span>🔴 Protect lives with SafePaw</span>
        </div>
      </div>

      {authMessage && (
        <div className="auth-note-wrap">
          <p className="auth-note">{authMessage}</p>
        </div>
      )}

      <main>
        {activeTab === "home" && (
          <>
            <section className="hero">
              <div className="hero-content">
                <span className="pill">Integrated Safety Platform</span>
                <h2>Protecting women, helping dogs, and building safer roads.</h2>
                <p>
                  SafePaw is a clean and modern platform that supports women
                  safety, emergency alerts, dog rescue, driver awareness,
                  reporting, adoption, and future AI-based safety expansion.
                </p>

                <div className="hero-actions">
                  <button className="primary-btn" onClick={() => switchTab("women")}>
                    Explore Women Safety
                  </button>
                  <button className="secondary-btn" onClick={() => switchTab("report")}>
                    Report Emergency
                  </button>
                </div>
              </div>

              <div className="hero-image-wrap">
                <img src={heroImg} alt="SafePaw hero" className="hero-image" />
              </div>
            </section>

            <section className="section">
              <div className="section-head center-head">
                <span className="section-tag">Main Features</span>
                <h3>Everything you need in one professional platform</h3>
              </div>

              <div className="cards-grid image-cards">
                {homeCards.map((card) => (
                  <div className="feature-card image-feature" key={card.title}>
                    <img src={card.image} alt={card.title} />
                    <div className="image-feature-body">
                      <h4>{card.title}</h4>
                      <p>{card.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="split-section">
              <div className="split-image">
                <img src={aboutImg} alt="About SafePaw" />
              </div>
              <div className="split-content">
                <span className="section-tag">About SafePaw</span>
                <h3>One project for women safety and dog rescue</h3>
                <p>
                  SafePaw connects trusted contact support, emergency alerts,
                  dog rescue reporting, driver awareness, adoption support,
                  and future intelligent safety features in one system.
                </p>
                <ul className="clean-list">
                  <li>Trusted contacts and emergency actions</li>
                  <li>Dog location awareness for drivers</li>
                  <li>Street dog and pet reporting support</li>
                  <li>Adoption and rescue workflows</li>
                  <li>Statistics and review insights</li>
                </ul>
              </div>
            </section>

            <section className="section">
              <div className="section-head center-head">
                <span className="section-tag">Impact Preview</span>
                <h3>SafePaw in numbers</h3>
              </div>
              <div className="stats-grid">
                {stats.slice(0, 4).map((item) => (
                  <div key={item.label} className="stat-card">
                    <h4>{item.value}</h4>
                    <p>{item.label}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="section">
              <div className="section-head center-head">
                <span className="section-tag">Call to Action</span>
                <h3>Join SafePaw and support a safer future</h3>
              </div>
              <div className="panel cta-panel">
                <p>
                  SafePaw is built to protect women, support dog rescue,
                  improve road awareness, and create a safer community through
                  digital emergency support.
                </p>
                <div className="hero-actions">
                  <button className="primary-btn" onClick={() => switchTab("signup")}>
                    Create Account
                  </button>
                  <button className="secondary-btn" onClick={() => switchTab("adoption")}>
                    Explore Adoption
                  </button>
                </div>
              </div>
            </section>
          </>
        )}

        {activeTab === "dashboard" && (
          <section className="page-section">
            <div className="section-head">
              <span className="section-tag">Dashboard</span>
              <h3>SafePaw activity overview</h3>
            </div>

            <div className="dashboard-top">
              <div className="dashboard-banner">
                <div>
                  <h4>{currentUser ? `Welcome, ${currentUser.name}` : "Platform Overview"}</h4>
                  <p>
                    Monitor women safety alerts, driver warning activity, dog
                    rescue requests, and adoption engagement in one dashboard.
                  </p>
                </div>
                <img src={dashboardImg} alt="SafePaw dashboard" />
              </div>
            </div>

            <div className="stats-grid">
              {currentUser ? (
                <>
                  <div className="stat-card">
                    <h4>{dashboardData.myContacts}+</h4>
                    <p>My Trusted Contacts</p>
                  </div>
                  <div className="stat-card">
                    <h4>{dashboardData.myAlerts}+</h4>
                    <p>My Safety Alerts</p>
                  </div>
                  <div className="stat-card">
                    <h4>{dashboardData.myReports}+</h4>
                    <p>My Reports</p>
                  </div>
                  <div className="stat-card">
                    <h4>{liveStats.totalUsers}+</h4>
                    <p>Users Registered</p>
                  </div>
                  <div className="stat-card">
                    <h4>{liveStats.totalAlerts}+</h4>
                    <p>Total Alerts Sent</p>
                  </div>
                  <div className="stat-card">
                    <h4>{liveStats.safeMessages}+</h4>
                    <p>Safe Messages</p>
                  </div>
                </>
              ) : (
                stats.slice(0, 6).map((item) => (
                  <div key={item.label} className="stat-card">
                    <h4>{item.value}</h4>
                    <p>{item.label}</p>
                  </div>
                ))
              )}
            </div>

            <div className="dashboard-panels">
              <div className="panel">
                <h4>Recent Activity</h4>
                {!currentUser ? (
                  <>
                    <p>Login to view your real recent activity.</p>
                    <p>Women safety activity will be shown here.</p>
                    <p>Saved contacts and latest alert type will appear here.</p>
                    <p>Dashboard becomes personalized after login.</p>
                  </>
                ) : dashboardData.myRecentActivity.length > 0 ? (
                  dashboardData.myRecentActivity.map((item, index) => (
                    <p key={index}>
                      {item.type} alert • {new Date(item.createdAt).toLocaleString()}
                    </p>
                  ))
                ) : (
                  <>
                    <p>No alert activity yet.</p>
                    <p>Send SOS, danger, safe, or low battery alert.</p>
                  </>
                )}
              </div>

              <div className="panel">
                <h4>System Modules</h4>
                <p>Women Safety Module Active</p>
                <p>Driver Alert Module Active</p>
                <p>Rescue & Adoption Module Active</p>
                <p>Review & Statistics Module Active</p>
                {currentUser && <p>Latest alert type: {dashboardData.myLastAlertType}</p>}
              </div>
            </div>
          </section>
        )}

        {activeTab === "signup" && (
          <section className="page-section auth-wrap">
            <form className="form-card auth-card" onSubmit={(e) => e.preventDefault()}>
              <h3>Create SafePaw Account</h3>
              <input
                type="text"
                placeholder="Full Name"
                value={signupData.name}
                onChange={(e) => setSignupData({ ...signupData, name: e.target.value })}
              />
              <input
                type="email"
                placeholder="Email Address"
                value={signupData.email}
                onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
              />
              <input
                type="text"
                placeholder="Phone Number"
                maxLength={10}
                value={signupData.phone}
                onChange={(e) =>
                  setSignupData({
                    ...signupData,
                    phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                  })
                }
              />
              <input
                type="password"
                placeholder="Password"
                value={signupData.password}
                onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
              />
              <div className="toggle-row">
                <label className="toggle-label">
                  <input
                    type="checkbox"
                    checked={voiceEnabled}
                    onChange={() => setVoiceEnabled(!voiceEnabled)}
                  />
                  Enable Voice Alerts
                </label>
              </div>
              <button type="button" className="primary-btn" onClick={handleSignup}>
                Signup
              </button>
              {signupMessage && <p className="auth-info">{signupMessage}</p>}
            </form>
          </section>
        )}

        {activeTab === "login" && (
          <section className="page-section auth-wrap">
            <form className="form-card auth-card" onSubmit={(e) => e.preventDefault()}>
              <h3>Login to SafePaw</h3>
              <input
                type="email"
                placeholder="Email Address"
                value={loginData.email}
                onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
              />
              <input
                type="password"
                placeholder="Password"
                value={loginData.password}
                onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
              />
              <div className="toggle-row">
                <label className="toggle-label">
                  <input
                    type="checkbox"
                    checked={voiceEnabled}
                    onChange={() => setVoiceEnabled(!voiceEnabled)}
                  />
                  Enable Voice Alerts
                </label>
              </div>
              <button type="button" className="primary-btn" onClick={handleLogin}>
                Login
              </button>
              {loginMessage && <p className="auth-info">{loginMessage}</p>}
            </form>
          </section>
        )}

        {activeTab === "women" && (
          <section className="page-section">
            <div className="section-head">
              <span className="section-tag">Women Safety</span>
              <h3>Emergency protection with trusted contacts</h3>
            </div>

            <div className="ticker green">
              <div className="ticker-track">
                <span>🟢 Signup required for personal safety data</span>
                <span>💙 Add favorite trusted contacts</span>
                <span>🔴 Send SOS and danger message</span>
                <span>🟢 Share live location after login</span>
                <span>💙 Safety data stored only for logged-in user</span>
              </div>
            </div>

            <div className="split-section inner women-top">
              <div className="split-image">
                <img src={womenImg} alt="Women safety" className="hero-image" />
              </div>
              <div className="split-content">
                <h4>Women Safety Module</h4>
                <p>
                  This module helps women send safety notifications, last known
                  location, current live location, safe message, and emergency
                  SOS alerts to family members through trusted contacts.
                </p>
                {!currentUser ? (
                  <div className="button-stack">
                    <button className="primary-btn" onClick={() => switchTab("signup")}>
                      Signup to Continue
                    </button>
                    <button className="secondary-btn" onClick={() => switchTab("login")}>
                      Login
                    </button>
                  </div>
                ) : (
                  <div className="logged-badge">Logged in as {currentUser.name}</div>
                )}
              </div>
            </div>

            {!currentUser ? (
              <div className="panel gated-panel">
                <h4>Please login to access women safety features</h4>
                <p>
                  Trusted contacts, safety message, danger message, and location
                  sharing are shown only after signup/login.
                </p>
              </div>
            ) : (
              <div className="module-grid">
                <div className="panel">
                  <h4>Favorite Contacts</h4>
                  {trustedContacts.map((contact, index) => (
                    <div className="inline-form" key={index}>
                      <input
                        type="text"
                        placeholder="Contact Name"
                        value={contact.name}
                        onChange={(e) => updateContact(index, "name", e.target.value)}
                      />
                      <input
                        type="text"
                        placeholder="Phone Number"
                        value={contact.phone}
                        maxLength={10}
                        onChange={(e) => updateContact(index, "phone", e.target.value)}
                      />
                      <input
                        type="email"
                        placeholder="Email Address"
                        value={contact.email}
                        onChange={(e) => updateContact(index, "email", e.target.value)}
                      />
                      <button
                        type="button"
                        className="secondary-btn"
                        onClick={() => removeContact(index)}
                      >
                        Remove
                      </button>
                    </div>
                  ))}

                  <div className="button-stack">
                    <button className="secondary-btn" onClick={addContact}>
                      + Add More Contact
                    </button>
                    <button className="primary-btn" onClick={saveContacts}>
                      Save Contacts
                    </button>
                  </div>

                  <p className="mini-note">
                    Trusted contacts are saved only for the logged-in user.
                  </p>

                  {contactsMessage && <p className="success-text">{contactsMessage}</p>}
                </div>

                <div className="panel">
                  <h4>Emergency Actions</h4>
                  <div className="button-stack">
                    <button className="danger-btn" onClick={handleSOS}>
                      Send SOS Alert
                    </button>
                    <button className="primary-btn" onClick={handleDanger}>
                      Send Danger Notification
                    </button>
                    <button className="primary-btn" onClick={handleSafe}>
                      Send Safe Message
                    </button>
                    <button className="secondary-btn" onClick={handleLowBattery}>
                      Send Low Battery Alert
                    </button>
                    <button
                      className="secondary-btn"
                      onClick={() => getCurrentLocation("women")}
                    >
                      Share Live Location
                    </button>
                    <button
                      className="secondary-btn"
                      onClick={() =>
                        openWhatsApp("Hello SafePaw Team, I need women safety support.")
                      }
                    >
                      WhatsApp Safety Help
                    </button>
                  </div>

                  {sosMessage && <p className="success-text">{sosMessage}</p>}
                  {womenLocationMessage && <p className="success-text">{womenLocationMessage}</p>}

                  {womenCurrentLocation && (
                    <div className="mini-note" style={{ marginTop: "12px" }}>
                      <p>
                        <strong>Current Location:</strong> {womenCurrentLocation.link}
                      </p>
                    </div>
                  )}

                  {womenLastLocation && (
                    <div className="mini-note" style={{ marginTop: "8px" }}>
                      <p>
                        <strong>Last Saved Location:</strong> {womenLastLocation.link}
                      </p>
                    </div>
                  )}

                  {womenCurrentLocation && (
                    <iframe
                      title="Women Safety Live Map"
                      width="100%"
                      height="220"
                      style={{ border: 0, borderRadius: "16px", marginTop: "14px" }}
                      loading="lazy"
                      allowFullScreen
                      src={`https://maps.google.com/maps?q=${womenCurrentLocation.latitude},${womenCurrentLocation.longitude}&z=15&output=embed`}
                    />
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        {activeTab === "driver" && (
          <section className="page-section">
            <div className="section-head">
              <span className="section-tag">Driver Alert</span>
              <h3>Road awareness, dog location tracking, and smart guidance</h3>
            </div>

            <div className="ticker red">
              <div className="ticker-track">
                <span>🔴 Reduce speed near dog zones</span>
                <span>💙 Login required for dog location visibility</span>
                <span>🟢 GPS guidance for safer driving</span>
                <span>🔴 Voice alert for street dogs ahead</span>
                <span>💙 Future AI fine scope included</span>
              </div>
            </div>

            <div className="split-section inner">
              <div className="split-image">
                <img src={driverImg} alt="Driver alert" className="hero-image" />
              </div>
              <div className="split-content">
                <h4>Driver Alert Access</h4>
                <p>
                  This module is designed for verified users. Signup/login is
                  required to access dog-zone guidance and tracking features.
                </p>
                {!currentUser ? (
                  <div className="button-stack">
                    <button className="primary-btn" onClick={() => switchTab("signup")}>
                      Signup for Driver Alert
                    </button>
                    <button className="secondary-btn" onClick={() => switchTab("login")}>
                      Login
                    </button>
                  </div>
                ) : (
                  <div className="logged-badge">
                    Driver access active for {currentUser.name}
                  </div>
                )}
              </div>
            </div>

            {!currentUser ? (
              <div className="panel gated-panel">
                <h4>Please login to access driver alert features</h4>
                <p>
                  Dog locations, guidance, and tracking are shown only after signup/login.
                </p>
              </div>
            ) : (
              <>
                <div className="panel" style={{ marginBottom: "24px" }}>
                  <h4>Driver Registration</h4>
                  <div className="two-col">
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={driverForm.fullName}
                      onChange={(e) =>
                        setDriverForm({ ...driverForm, fullName: e.target.value })
                      }
                    />
                    <input
                      type="text"
                      placeholder="Mobile Number"
                      value={driverForm.mobileNumber}
                      maxLength={10}
                      onChange={(e) =>
                        setDriverForm({
                          ...driverForm,
                          mobileNumber: e.target.value.replace(/\D/g, "").slice(0, 10),
                        })
                      }
                    />
                  </div>

                  <div className="two-col">
                    <input
                      type="text"
                      placeholder="DL Number"
                      value={driverForm.dlNumber}
                      onChange={(e) =>
                        setDriverForm({
                          ...driverForm,
                          dlNumber: e.target.value.toUpperCase().replace(/\s+/g, ""),
                        })
                      }
                    />
                    <input
                      type="text"
                      placeholder="Vehicle Number"
                      value={driverForm.vehicleNumber}
                      onChange={(e) =>
                        setDriverForm({
                          ...driverForm,
                          vehicleNumber: e.target.value.toUpperCase(),
                        })
                      }
                    />
                  </div>

                  <div className="button-stack">
                    <button className="primary-btn" onClick={registerDriver}>
                      Register Driver
                    </button>
                    <button className="danger-btn" onClick={triggerDriverWarning}>
                      Trigger Zone Warning
                    </button>
                  </div>

                  {driverProfile && (
                    <p className="mini-note">
                      Registered Vehicle: {driverProfile.vehicleNumber} • Warning Count:{" "}
                      {driverProfile.warningCount}
                    </p>
                  )}

                  {driverMessage && <p className="success-text">{driverMessage}</p>}
                </div>

                <div className="module-grid">
                  <div className="panel">
                    <h4>Dog Location & GPS Guidance</h4>
                    <p>
                      Drivers can view dog-sensitive locations, accident-prone areas,
                      and smart guidance alerts for safer road movement.
                    </p>

                    <div className="button-stack">
                      <button
                        className="primary-btn"
                        onClick={() =>
                          setDriverLocationMessage(
                            "Dog location detected near Market Junction and School Circle."
                          )
                        }
                      >
                        Show Dog Location
                      </button>

                      <button
                        className="secondary-btn"
                        onClick={() => getCurrentLocation("driver")}
                      >
                        Open GPS Guidance
                      </button>

                      <button
                        className="secondary-btn"
                        onClick={() =>
                          openWhatsApp(
                            "Hello SafePaw Team, I need dog location or road alert support."
                          )
                        }
                      >
                        WhatsApp Driver Help
                      </button>
                    </div>

                    {driverLocationMessage && (
                      <p className="success-text">{driverLocationMessage}</p>
                    )}

                    <div className="fake-map">
                      <div className="map-box">
                        <p>📍 Dog Zone A - Main Road</p>
                        <p>📍 Dog Zone B - School Circle</p>
                        <p>📍 Dog Zone C - Market Junction</p>
                        {activeDogZone && (
                          <p>
                            <strong>Active Zone:</strong> {activeDogZone}
                          </p>
                        )}
                      </div>
                    </div>

                    {driverCurrentLocation && (
                      <iframe
                        title="Driver Live Map"
                        width="100%"
                        height="220"
                        style={{ border: 0, borderRadius: "16px", marginTop: "14px" }}
                        loading="lazy"
                        allowFullScreen
                        src={`https://maps.google.com/maps?q=${driverCurrentLocation.latitude},${driverCurrentLocation.longitude}&z=15&output=embed`}
                      />
                    )}
                  </div>

                  <div className="panel">
                    <h4>Driver Alert Demo</h4>
                    <p>
                      This module warns drivers when dog movement or dog-sensitive
                      road zones are identified. Voice alerts improve awareness.
                    </p>

                    <div className="button-stack">
                      <button className="danger-btn" onClick={handleDriverAlert}>
                        Trigger Voice Alert
                      </button>

                      <button
                        className="secondary-btn"
                        onClick={() =>
                          speakText("Please slow down. Street dogs ahead.")
                        }
                      >
                        Repeat Warning
                      </button>
                    </div>

                    {driverMessage && <p className="success-text">{driverMessage}</p>}
                  </div>
                </div>
              </>
            )}

            <section className="section">
              <div className="section-head">
                <span className="section-tag">Fine System Demo</span>
                <h3>Misuse and fake reporting control</h3>
              </div>
              <div className="panel">
                <p>
                  In future scope, repeated alert ignorance or fake reporting can
                  be tracked with AI-based control and penalty logic.
                </p>
                <p className="warning-text">
                  Demo Note: AI-based fine detection is part of future scope.
                </p>
              </div>
            </section>
          </section>
        )}

        {activeTab === "report" && (
          <section className="page-section">
            <div className="section-head">
              <span className="section-tag">Report</span>
              <h3>Emergency dog rescue and support reporting</h3>
            </div>

            <div className="split-section inner report-top">
              <div className="split-image">
                <img src={reportImg} alt="Dog report support" className="hero-image" />
              </div>
              <div className="split-content">
                <h4>Quick Reporting Support</h4>
                <p>
                  Report street dog accidents, pet emergencies, health issues,
                  abuse, and urgent rescue cases through this section.
                </p>
                <div className="button-stack">
                  <button
                    className="secondary-btn"
                    onClick={() =>
                      openWhatsApp(
                        "Hello SafePaw Team, I need help regarding dog registration or health issue."
                      )
                    }
                  >
                    WhatsApp Registration / Health Help
                  </button>
                </div>
              </div>
            </div>

            <form className="form-card" onSubmit={(e) => e.preventDefault()}>
              <div className="two-col">
                <input
                  type="text"
                  placeholder="Reporter Name"
                  value={reportForm.reporterName}
                  onChange={(e) =>
                    setReportForm({ ...reportForm, reporterName: e.target.value })
                  }
                />
                <input
                  type="text"
                  placeholder="Phone Number"
                  value={reportForm.phone}
                  maxLength={10}
                  onChange={(e) =>
                    setReportForm({
                      ...reportForm,
                      phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                    })
                  }
                />
              </div>

              <div className="two-col">
                <input
                  type="text"
                  placeholder="Report Year"
                  value={reportForm.reportYear}
                  readOnly
                />
                <select
                  value={reportForm.reportType}
                  onChange={(e) =>
                    setReportForm({ ...reportForm, reportType: e.target.value })
                  }
                >
                  <option value="">Report Type</option>
                  <option>Street Dog Accident</option>
                  <option>Pet Dog Accident</option>
                  <option>Health Issue</option>
                  <option>Dog Bite Incident</option>
                  <option>Animal Abuse</option>
                  <option>Emergency Rescue</option>
                </select>
              </div>

              <div className="two-col">
                <select
                  value={reportForm.dogType}
                  onChange={(e) =>
                    setReportForm({ ...reportForm, dogType: e.target.value })
                  }
                >
                  <option value="">Dog Type</option>
                  <option>Street Dog</option>
                  <option>Pet Dog</option>
                </select>
                <input
                  type="text"
                  placeholder="Pet Name (if available)"
                  value={reportForm.petName}
                  onChange={(e) =>
                    setReportForm({ ...reportForm, petName: e.target.value })
                  }
                />
              </div>

              <input
                type="text"
                placeholder="Owner Number (if pet)"
                value={reportForm.ownerNumber}
                maxLength={10}
                onChange={(e) =>
                  setReportForm({
                    ...reportForm,
                    ownerNumber: e.target.value.replace(/\D/g, "").slice(0, 10),
                  })
                }
              />

              <input
                type="text"
                placeholder="Location"
                value={reportForm.location}
                onChange={(e) =>
                  setReportForm({ ...reportForm, location: e.target.value })
                }
              />

              <textarea
                placeholder="Describe the issue clearly"
                rows="5"
                value={reportForm.description}
                onChange={(e) =>
                  setReportForm({ ...reportForm, description: e.target.value })
                }
              ></textarea>

              <div className="upload-box">
                <label>Upload Dog Image / Accident Proof</label>
                <input type="file" />
              </div>

              <div className="button-stack">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={captureReportLocation}
                >
                  Capture Live Location
                </button>

                <button
                  type="button"
                  className="primary-btn"
                  onClick={submitReportToBackend}
                >
                  Submit Report
                </button>
              </div>

              {reportMessage && <p className="success-text">{reportMessage}</p>}

              {reportStatusInfo.reportId && (
                <div className="mini-note" style={{ marginTop: "12px" }}>
                  <p>
                    <strong>Report ID:</strong> {reportStatusInfo.reportId}
                  </p>
                  <p>
                    <strong>Status:</strong> {reportStatusInfo.status}
                  </p>
                  <p>
                    <strong>ETA:</strong> {reportStatusInfo.eta}
                  </p>
                </div>
              )}

              {reportLiveLocation && (
                <iframe
                  title="Report Live Map"
                  width="100%"
                  height="220"
                  style={{ border: 0, borderRadius: "16px", marginTop: "14px" }}
                  loading="lazy"
                  allowFullScreen
                  src={`https://maps.google.com/maps?q=${reportLiveLocation.latitude},${reportLiveLocation.longitude}&z=15&output=embed`}
                />
              )}
            </form>
          </section>
        )}

        {activeTab === "adoption" && (
          <section className="page-section">
            <div className="section-head">
              <span className="section-tag">Adoption</span>
              <h3>Adopt and support rescued dogs</h3>
            </div>

            <div className="panel">
              <p>
                SafePaw supports responsible adoption. Browse dogs, register your
                details, and connect with the team for further guidance.
              </p>
            </div>

            <div className="cards-grid">
              {adoptionDogs.map((dog) => (
                <div className="dog-card" key={dog.name}>
                  <img src={dog.image} alt={dog.name} />
                  <div className="dog-card-body">
                    <h4>{dog.name}</h4>
                    <p>{dog.age}</p>
                    <p>{dog.health}</p>
                    <button
                      type="button"
                      className="primary-btn"
                      onClick={() => handleApplyAdoption(dog)}
                      style={{ marginTop: "10px" }}
                    >
                      Apply Adoption
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {selectedAdoptionDog && (
              <div className="panel" style={{ marginTop: "20px" }}>
                <h4>Selected Dog</h4>
                <p>
                  <strong>Name:</strong> {selectedAdoptionDog.name}
                </p>
                <p>
                  <strong>Age:</strong> {selectedAdoptionDog.age}
                </p>
                <p>
                  <strong>Health:</strong> {selectedAdoptionDog.health}
                </p>
              </div>
            )}

            <form className="form-card" onSubmit={(e) => e.preventDefault()}>
              <div className="two-col">
                <input
                  type="text"
                  placeholder="Full Name"
                  value={adoptionForm.fullName}
                  onChange={(e) =>
                    setAdoptionForm({ ...adoptionForm, fullName: e.target.value })
                  }
                />
                <input
                  type="text"
                  placeholder="Phone Number"
                  value={adoptionForm.phone}
                  maxLength={10}
                  onChange={(e) =>
                    setAdoptionForm({
                      ...adoptionForm,
                      phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                    })
                  }
                />
              </div>

              <div className="two-col">
                <input
                  type="text"
                  placeholder="Preferred Dog Name"
                  value={adoptionForm.dogName}
                  onChange={(e) =>
                    setAdoptionForm({ ...adoptionForm, dogName: e.target.value })
                  }
                />
                <input
                  type="text"
                  placeholder="Dog Age"
                  value={adoptionForm.dogAge}
                  onChange={(e) =>
                    setAdoptionForm({ ...adoptionForm, dogAge: e.target.value })
                  }
                />
              </div>

              <input
                type="text"
                placeholder="Address"
                value={adoptionForm.address}
                onChange={(e) =>
                  setAdoptionForm({ ...adoptionForm, address: e.target.value })
                }
              />

              <textarea
                placeholder="Reason for adoption"
                rows="5"
                value={adoptionForm.reason}
                onChange={(e) =>
                  setAdoptionForm({ ...adoptionForm, reason: e.target.value })
                }
              ></textarea>

              <div className="button-stack">
                <button type="button" className="primary-btn" onClick={submitAdoption}>
                  Submit Adoption Request
                </button>
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() =>
                    openWhatsApp("Hello SafePaw Team, I want to know more about dog adoption.")
                  }
                >
                  WhatsApp Adoption Help
                </button>
              </div>

              {adoptionMessage && <p className="success-text">{adoptionMessage}</p>}
              {adoptionReply && <p className="success-text">{adoptionReply}</p>}
            </form>
          </section>
        )}

        {activeTab === "statistics" && (
          <section className="page-section">
            <div className="section-head">
              <span className="section-tag">Statistics</span>
              <h3>Usage, safety activity, and community impact</h3>
            </div>

            <div className="stats-grid">
              {stats.map((item) => (
                <div key={item.label} className="stat-card">
                  <h4>{item.value}</h4>
                  <p>{item.label}</p>
                </div>
              ))}
            </div>

            <div className="dashboard-panels">
              <div className="panel">
                <h4>Alert Overview</h4>
                <p>SOS Alerts: {liveStats.sosAlerts}</p>
                <p>Danger Alerts: {liveStats.dangerAlerts}</p>
                <p>Safe Messages: {liveStats.safeMessages}</p>
                <p>Low Battery Alerts: {liveStats.lowBatteryAlerts}</p>
              </div>

              <div className="panel chart-panel">
                <h4>User Satisfaction Graph</h4>

                <div className="bar-chart">
                  <div className="bar-wrap">
                    <span>Excellent</span>
                    <div className="bar">
                      <div style={{ width: `${satisfactionStats.excellent}%` }}></div>
                    </div>
                  </div>

                  <div className="bar-wrap">
                    <span>Good</span>
                    <div className="bar">
                      <div style={{ width: `${satisfactionStats.good}%` }}></div>
                    </div>
                  </div>

                  <div className="bar-wrap">
                    <span>Average</span>
                    <div className="bar">
                      <div style={{ width: `${satisfactionStats.average}%` }}></div>
                    </div>
                  </div>
                </div>

                <div className="mini-note" style={{ marginTop: "14px" }}>
                  <p><strong>Total Reviews:</strong> {liveStats.totalReviews}</p>
                  <p><strong>Average Rating:</strong> {liveStats.averageRating} / 5</p>
                  <p>
                    <strong>Rating Split:</strong> 5★ {liveStats.fiveStar}, 4★ {liveStats.fourStar},
                    3★ {liveStats.threeStar}, 2★ {liveStats.twoStar}, 1★ {liveStats.oneStar}
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {activeTab === "reviews" && (
          <section className="page-section">
            <div className="section-head">
              <span className="section-tag">Reviews</span>
              <h3>User feedback and experience</h3>
            </div>

            <div className="cards-grid">
              {mergedReviews.map((review, index) => (
                <div key={review._id || index} className="feature-card">
                  <h4>{review.name}</h4>
                  <small>{review.role || "SafePaw User"}</small>
                  <p>{"★".repeat(Number(review.rating || 5))}</p>
                  <p>{review.text}</p>
                </div>
              ))}
            </div>

            <form className="form-card" onSubmit={(e) => e.preventDefault()}>
              <input
                type="text"
                placeholder="Your Name"
                value={reviewForm.name}
                onChange={(e) =>
                  setReviewForm({ ...reviewForm, name: e.target.value })
                }
              />

              <select
                value={reviewForm.rating}
                onChange={(e) =>
                  setReviewForm({ ...reviewForm, rating: e.target.value })
                }
              >
                <option value="5">5 Star</option>
                <option value="4">4 Star</option>
                <option value="3">3 Star</option>
                <option value="2">2 Star</option>
                <option value="1">1 Star</option>
              </select>

              <textarea
                placeholder="Write your review"
                rows="5"
                value={reviewForm.text}
                onChange={(e) =>
                  setReviewForm({ ...reviewForm, text: e.target.value })
                }
              ></textarea>

              <button
                type="button"
                className="primary-btn"
                onClick={submitReviewToBackend}
              >
                Submit Review
              </button>

              {reviewMessage && <p className="success-text">{reviewMessage}</p>}
            </form>
          </section>
        )}
      </main>

      <footer className="footer">
        <div className="footer-mini">
          <div>
            <h4>SafePaw</h4>
            <p>Protecting lives—human and animal—with smart emergency support.</p>
          </div>

          <div>
            <p>Emergency: 112 | Women Helpline: 1091 | Ambulance: 108</p>
            <p>Developed by Sanika H H</p>
          </div>

          <div>
            <button
              className="footer-wa-btn"
              onClick={() =>
                openWhatsApp("Hello SafePaw Team, I need quick support.")
              }
            >
              Contact on WhatsApp
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}