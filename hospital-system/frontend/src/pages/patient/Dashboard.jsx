import { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { io } from "socket.io-client";
import {
  Calendar,
  Clock,
  Plus,
  UserCircle,
  MessageSquare,
  Send,
  Camera,
  Image as ImageIcon
} from "lucide-react";
import { format } from "date-fns";
import { useAuth } from "../../context/AuthContext";
import DepartmentGallery from "../../components/DepartmentGallery";
import Sidebar from "../../components/Sidebar";

const PatientDashboard = () => {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState("appointments");

  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);

  const [selectedDept, setSelectedDept] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");

  const [galleryDept, setGalleryDept] = useState("");

  const [profile, setProfile] = useState({
    address: "",
    pin: "",
    importantDetails: "",
    bloodGroup: "",
    height: "",
    weight: "",
    emergencyContact: ""
  });

  const [loading, setLoading] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [socket, setSocket] = useState(null);
  const [activeChatDoctor, setActiveChatDoctor] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");

  const chatEndRef = useRef(null);

  const patientTabs = [
    { id: "appointments", label: "Appointments", icon: Calendar },
    { id: "profile", label: "Profile", icon: UserCircle },
    { id: "chat", label: "Messages", icon: MessageSquare },
    { id: "media", label: "Hospital Tour", icon: ImageIcon }
  ];

  const getToken = () => {
    const userInfo = localStorage.getItem("userInfo");
    return userInfo ? JSON.parse(userInfo).token : "";
  };

  const fetchDepartments = useCallback(async () => {
    const { data } = await axios.get("/api/departments");
    setDepartments(data);
  }, []);

  const fetchDoctors = useCallback(async () => {
    const { data } = await axios.get("/api/doctors");
    setDoctors(data);
  }, []);

  const fetchAppointments = useCallback(async () => {
    const { data } = await axios.get("/api/appointments/myappointments", {
      headers: { Authorization: `Bearer ${getToken()}` }
    });
    setAppointments(data);
  }, []);

  const fetchProfile = useCallback(async () => {
    const { data } = await axios.get("/api/patients/profile", {
      headers: { Authorization: `Bearer ${getToken()}` }
    });

    setProfile({
      address: data?.address || "",
      pin: data?.pin || "",
      importantDetails: data?.importantDetails || "",
      bloodGroup: data?.bloodGroup || "",
      height: data?.height || "",
      weight: data?.weight || "",
      emergencyContact: data?.emergencyContact || ""
    });
  }, []);

  const fetchMessages = useCallback(async doctorId => {
    const { data } = await axios.get(`/api/messages/${doctorId}`, {
      headers: { Authorization: `Bearer ${getToken()}` }
    });

    setMessages(data);
  }, []);

  useEffect(() => {
    fetchDepartments();
    fetchDoctors();
    fetchAppointments();
    fetchProfile();

    const newSocket = io("http://localhost:5001");
    setSocket(newSocket);

    if (user) newSocket.emit("join_chat", user._id);

    return () => newSocket.close();
  }, [user, fetchDepartments, fetchDoctors, fetchAppointments, fetchProfile]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (activeChatDoctor) {
      fetchMessages(activeChatDoctor._id);
    }
  }, [activeChatDoctor, fetchMessages]);

  const handleBook = async e => {
    e.preventDefault();

    if (!selectedDept || !selectedDoctor || !appointmentDate) {
      toast.error("Fill all fields");
      return;
    }

    try {
      setLoading(true);

      await axios.post(
        "/api/appointments",
        {
          departmentId: selectedDept,
          doctorId: selectedDoctor,
          date: appointmentDate
        },
        { headers: { Authorization: `Bearer ${getToken()}` } }
      );

      toast.success("Appointment booked");

      fetchAppointments();

      setSelectedDept("");
      setSelectedDoctor("");
      setAppointmentDate("");
    } catch {
      toast.error("Booking failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async e => {
    e.preventDefault();

    try {
      setSavingProfile(true);

      await axios.put("/api/patients/profile", profile, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });

      toast.success("Profile updated");
    } catch {
      toast.error("Update failed");
    } finally {
      setSavingProfile(false);
    }
  };

  const uploadFileHandler = async e => {
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append("image", file);

    setUploadingImage(true);

    const { data } = await axios.post("/api/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${getToken()}`
      }
    });

    const userInfo = JSON.parse(localStorage.getItem("userInfo"));
    userInfo.photoUrl = data.photoUrl;

    localStorage.setItem("userInfo", JSON.stringify(userInfo));

    setUploadingImage(false);
    toast.success("Photo updated");
  };

  const handleSendMessage = async e => {
    e.preventDefault();

    if (!newMessage.trim() || !activeChatDoctor) return;

    const { data } = await axios.post(
      "/api/messages",
      {
        receiverId: activeChatDoctor?.user?._id,
        text: newMessage
      },
      { headers: { Authorization: `Bearer ${getToken()}` } }
    );

    socket.emit("send_message", data);
    setMessages(prev => [...prev, data]);
    setNewMessage("");
  };

  const filteredDoctors = doctors.filter(
    d => d?.department?._id === selectedDept
  );

  return (
    <div className="flex min-h-[calc(100vh-5rem)] bg-slate-50 dark:bg-slate-900 overflow-hidden">
      <Sidebar tabs={patientTabs} activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="flex-1 p-8 overflow-y-auto space-y-6 relative z-10 custom-scrollbar">

        {/* Ambient Background Glows */}
        <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden">
          <div className="absolute top-[10%] left-[-10%] w-[40%] h-[40%] bg-primary-500/10 dark:bg-primary-600/10 blur-[120px] rounded-full mix-blend-multiply dark:mix-blend-screen"></div>
          <div className="absolute top-[20%] right-[-10%] w-[40%] h-[40%] bg-brand-500/10 dark:bg-brand-600/10 blur-[120px] rounded-full mix-blend-multiply dark:mix-blend-screen"></div>
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 bg-white/50 dark:bg-slate-800/50 backdrop-blur-xl p-6 rounded-2xl shadow-sm border border-white/20 dark:border-white/5">
          <div>
            <h1 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-br from-primary-700 to-brand-800 dark:from-primary-400 dark:to-brand-300">
              Welcome, {user?.name || "Patient"}
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium">Manage your appointments, profile, and health records</p>
          </div>
        </div>

        {/* APPOINTMENTS */}
        {activeTab === "appointments" && (
          <div className="grid lg:grid-cols-3 gap-6">

            <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 h-fit">

              <h2 className="text-xl font-bold mb-6 text-slate-900 dark:text-white flex items-center">
                <Calendar className="w-5 h-5 mr-3 text-primary-500 dark:text-primary-400" /> Book Appointment
              </h2>

              <form onSubmit={handleBook} className="space-y-4">

                <select
                  value={selectedDept}
                  onChange={e => {
                    setSelectedDept(e.target.value);
                    setSelectedDoctor("");
                  }}
                  className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 dark:text-white p-3.5 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none"
                >
                  <option value="">Select Department</option>

                  {departments.map(d => (
                    <option key={d._id} value={d._id}>
                      {d?.name}
                    </option>
                  ))}

                </select>

                <select
                  value={selectedDoctor}
                  onChange={e => setSelectedDoctor(e.target.value)}
                  className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 dark:text-white p-3.5 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none"
                >
                  <option value="">Select Doctor</option>

                  {filteredDoctors.map(d => (
                    <option key={d._id} value={d._id}>
                      Dr. {d?.user?.name || "Unknown"}
                    </option>
                  ))}

                </select>

                <input
                  type="date"
                  value={appointmentDate}
                  onChange={e => setAppointmentDate(e.target.value)}
                  className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 dark:text-white p-3.5 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none"
                />

                <button className="bg-primary-600 hover:bg-primary-700 text-white w-full py-4 rounded-xl font-bold shadow-md hover:shadow-primary-500/30 transition-all transform hover:-translate-y-0.5 mt-2">
                  {loading ? "Booking in progress..." : "Confirm Booking"}
                </button>

              </form>
            </div>

            <div className="lg:col-span-2 space-y-4">
              <h2 className="text-xl font-bold mb-6 text-slate-900 dark:text-white flex items-center px-2">
                <Clock className="w-5 h-5 mr-3 text-brand-500 dark:text-brand-400" /> My Appointments
              </h2>

              {appointments.length === 0 ? (
                <div className="bg-white/50 dark:bg-slate-800/50 rounded-3xl p-12 text-center border border-dashed border-slate-300 dark:border-slate-700">
                  <Calendar className="w-12 h-12 mx-auto text-slate-400 dark:text-slate-500 mb-4" />
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">No Appointments Yet</h3>
                  <p className="text-slate-500 dark:text-slate-400">Use the form to book your first health consultation.</p>
                </div>
              ) : ''}

              {appointments.map(app => {

                const doctorName = app?.doctor?.user?.name || "Unknown";
                const deptName = app?.department?.name || "General";

                return (
                  <div key={app._id} className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm flex items-center justify-between border border-slate-100 dark:border-slate-700 hover:shadow-md transition-shadow group">

                    <div className="flex items-center gap-5">
                      <div className="hidden sm:flex h-14 w-14 rounded-xl bg-primary-50 dark:bg-primary-900/20 text-primary-500 items-center justify-center font-bold border border-primary-100 dark:border-primary-800/50 group-hover:bg-primary-500 group-hover:text-white transition-colors duration-300 shadow-sm">
                        <UserCircle className="w-8 h-8" />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-lg text-slate-900 dark:text-white text-lg">
                          Dr. {doctorName}
                        </h3>

                        <p className="text-sm font-medium text-brand-600 dark:text-brand-400 mb-1">
                          {deptName}
                        </p>

                        <p className="text-xs font-semibold flex items-center text-slate-500 dark:text-slate-400">
                          <Clock className="w-3.5 h-3.5 mr-1.5" />
                          {app?.date
                            ? format(new Date(app.date), "MMMM do yyyy")
                            : "Date NA"}
                        </p>

                      </div>
                    </div>

                    <div className="text-right flex flex-col items-end">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Token</p>
                      <p className="text-3xl font-black text-slate-900 dark:text-white leading-none mb-3">
                        {app?.tokenNumber || "--"}
                      </p>

                      <span className={`text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg border ${app?.status === 'completed' ? 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-800/50 dark:text-emerald-400' : 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-900/20 dark:border-amber-800/50 dark:text-amber-400'}`}>
                        {app?.status || "pending"}
                      </span>

                    </div>

                  </div>
                );

              })}

            </div>

          </div>
        )}

        {/* PROFILE */}
        {activeTab === "profile" && (
          <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-sm max-w-4xl mx-auto border border-slate-200 dark:border-slate-700 relative overflow-hidden group animate-slide-up">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary-500 via-brand-500 to-primary-500 animate-gradient-bg"></div>

            <div className="mb-6 flex items-center">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">Patient Profile</h2>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-6">

              <div className="flex flex-col sm:flex-row items-center gap-8 mb-8 pb-8 border-b border-slate-100 dark:border-slate-700">

                <div className="relative">
                  {user?.photoUrl ? (
                    <img
                      src={`http://localhost:5001${user.photoUrl}`}
                      className="w-28 h-28 rounded-full object-cover border-4 border-primary-100 dark:border-slate-700 shadow-md"
                      alt="Profile"
                    />
                  ) : (
                    <div className="w-28 h-28 rounded-full bg-gradient-to-br from-primary-100 to-brand-100 dark:from-slate-700 dark:to-slate-600 flex items-center justify-center border-4 border-slate-50 dark:border-slate-800">
                      <UserCircle className="w-14 h-14 text-primary-400 dark:text-primary-300" />
                    </div>
                  )}
                  <label className="absolute bottom-0 right-0 bg-primary-600 hover:bg-primary-700 text-white p-2.5 rounded-full cursor-pointer shadow-lg transition-transform hover:scale-110">
                    <Camera className="w-4 h-4" />
                    <input type="file" onChange={uploadFileHandler} className="hidden" accept="image/*" disabled={uploadingImage} />
                  </label>
                </div>

                <div>
                  {uploadingImage && <p className="text-sm text-primary-600 font-bold mb-2 animate-pulse">Uploading photo...</p>}
                  <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm leading-relaxed">Ensure your profile information is up to date for doctors to evaluate your case effectively.</p>
                </div>

              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 ml-1">Address</label>
                  <input
                    placeholder="Street, City, State"
                    value={profile.address}
                    onChange={e =>
                      setProfile({ ...profile, address: e.target.value })
                    }
                    className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 dark:text-white p-3.5 rounded-xl focus:ring-2 focus:ring-primary-500 transition-all outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 ml-1">PIN / Zip Code</label>
                  <input
                    placeholder="PIN"
                    value={profile.pin}
                    onChange={e =>
                      setProfile({ ...profile, pin: e.target.value })
                    }
                    className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 dark:text-white p-3.5 rounded-xl focus:ring-2 focus:ring-primary-500 transition-all outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 ml-1">Blood Group</label>
                  <input
                    placeholder="e.g. O+, A-, B+"
                    value={profile.bloodGroup}
                    onChange={e =>
                      setProfile({ ...profile, bloodGroup: e.target.value })
                    }
                    className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 dark:text-white p-3.5 rounded-xl focus:ring-2 focus:ring-primary-500 transition-all outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 ml-1">Height</label>
                  <input
                    placeholder="(e.g. 5'10)"
                    value={profile.height}
                    onChange={e =>
                      setProfile({ ...profile, height: e.target.value })
                    }
                    className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 dark:text-white p-3.5 rounded-xl focus:ring-2 focus:ring-primary-500 transition-all outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 ml-1">Weight</label>
                  <input
                    placeholder="(e.g. 70kg)"
                    value={profile.weight}
                    onChange={e =>
                      setProfile({ ...profile, weight: e.target.value })
                    }
                    className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 dark:text-white p-3.5 rounded-xl focus:ring-2 focus:ring-primary-500 transition-all outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 ml-1">Emergency Contact</label>
                  <input
                    placeholder="Phone number"
                    value={profile.emergencyContact}
                    onChange={e =>
                      setProfile({ ...profile, emergencyContact: e.target.value })
                    }
                    className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 dark:text-white p-3.5 rounded-xl focus:ring-2 focus:ring-primary-500 transition-all outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1 pt-2">
                <label className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 ml-1">Medical Details & Histories</label>
                <textarea
                  placeholder="Mention any existing conditions, allergies, or past surgeries..."
                  value={profile.importantDetails}
                  onChange={e =>
                    setProfile({
                      ...profile,
                      importantDetails: e.target.value
                    })
                  }
                  className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 dark:text-white p-4 rounded-xl min-h-[120px] focus:ring-2 focus:ring-primary-500 transition-all outline-none resize-y"
                />
              </div>

              <div className="pt-4">
                <button className="bg-primary-600 text-white px-8 py-3.5 rounded-xl hover:bg-primary-700 font-bold shadow-md hover:shadow-primary-500/20 transition-all">
                  {savingProfile ? "Saving changes..." : "Save Profile Information"}
                </button>
              </div>

            </form>
          </div>
        )}

        {/* CHAT */}
        {activeTab === "chat" && (
          <div className="grid grid-cols-1 md:grid-cols-3 bg-white dark:bg-slate-800 rounded-3xl shadow-sm h-[500px] border border-slate-200 dark:border-slate-700 overflow-hidden max-w-5xl animate-slide-up relative z-10">

            <div className="border-r border-slate-200 dark:border-slate-700 flex flex-col">
              <div className="p-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
                <h3 className="font-semibold text-lg dark:text-white">Doctors</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Select a doctor to message</p>
              </div>

              <div className="overflow-y-auto flex-1 p-2 space-y-2 custom-scrollbar">
                {doctors.map(d => (
                  <div
                    key={d._id}
                    onClick={() => setActiveChatDoctor(d)}
                    className={`p-3 rounded-lg cursor-pointer transition flex items-center gap-3 ${activeChatDoctor?._id === d._id ? 'bg-primary-50 dark:bg-primary-900/30 border-primary-200 dark:border-primary-700/50' : 'hover:bg-slate-50 dark:hover:bg-slate-700/50 border-transparent'} border`}
                  >
                    <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center text-primary-600 font-bold border border-primary-200 dark:border-primary-800">
                      {d?.user?.name?.charAt(0) || 'D'}
                    </div>
                    <div>
                      <div className="font-medium dark:text-white leading-tight">Dr. {d?.user?.name}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{d?.department?.name || 'Doctor'}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="col-span-2 flex flex-col bg-slate-50 dark:bg-slate-900 relative">
              <div className="absolute inset-0 opacity-[0.03] dark:opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#4f46e5 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>

              {activeChatDoctor ? (
                <>
                  <div className="p-4 bg-white/95 dark:bg-slate-800/95 backdrop-blur-md shadow-sm z-10 border-b border-slate-200 dark:border-slate-700 flex items-center gap-3 relative">
                    <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center text-primary-600 font-bold border border-primary-200 dark:border-primary-800">
                      {activeChatDoctor?.user?.name?.charAt(0) || 'D'}
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg dark:text-white leading-tight">Dr. {activeChatDoctor?.user?.name}</h3>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">Online</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 p-4 overflow-y-auto space-y-4 custom-scrollbar">
                    {messages.map((msg, i) => {
                      const isMe = msg?.sender?._id === user?._id;
                      return (
                        <div key={i} className={`flex ${isMe ? 'justify-end' : 'justify-start'} chat-bubble-enter`} style={{ animationDelay: `${i * 0.02}s` }}>
                          <div className={`max-w-[70%] rounded-2xl px-5 py-3 ${isMe ? 'bg-gradient-to-r from-primary-600 to-brand-600 text-white rounded-br-none shadow-md' : 'bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-bl-none shadow-sm border border-slate-100 dark:border-slate-600'}`}>
                            <p className="leading-relaxed">{msg.text}</p>
                            <p className={`text-[10px] mt-1.5 text-right font-medium uppercase tracking-wider ${isMe ? 'text-primary-100' : 'text-slate-400'}`}>
                              {format(new Date(msg.createdAt || Date.now()), 'HH:mm')}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={chatEndRef} />
                  </div>

                  <form
                    onSubmit={handleSendMessage}
                    className="p-4 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex gap-2"
                  >
                    <input
                      value={newMessage}
                      onChange={e => setNewMessage(e.target.value)}
                      className="flex-1 border border-slate-300 dark:border-slate-600 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-slate-50 dark:bg-slate-700 dark:text-white"
                      placeholder="Type your message..."
                    />
                    <button disabled={!newMessage.trim()} className="bg-primary-600 hover:bg-primary-700 text-white rounded-full w-10 h-10 flex items-center justify-center disabled:opacity-50 transition">
                      <Send className="w-5 h-5 -ml-1 mt-1" />
                    </button>
                  </form>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-500 dark:text-slate-400">
                  <MessageSquare className="w-16 h-16 mb-4 opacity-50" />
                  <p>Select a doctor from the list to start messaging.</p>
                </div>
              )}
            </div>

          </div>
        )}

        {/* MEDIA */}
        {activeTab === "media" && (
          <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-700 animate-slide-up relative z-10 max-w-5xl">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
              <div>
                <h2 className="text-2xl font-black mb-1 dark:text-white tracking-tight flex items-center">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary-100 to-brand-100 dark:from-primary-900/40 dark:to-brand-900/40 rounded-xl flex items-center justify-center mr-4 shadow-inner">
                    <ImageIcon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                  </div>
                  Hospital Departments & Tour
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 ml-14">View media uploaded explicitly for each department.</p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-700">
              <select
                value={galleryDept}
                onChange={e => setGalleryDept(e.target.value)}
                className="border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary-500 outline-none bg-slate-50 dark:bg-slate-900/50 dark:text-white p-3 rounded-xl mb-6 w-full sm:w-64"
              >
                <option value="">Select Department filter</option>
                {departments.map(d => (
                  <option key={d._id} value={d._id}>
                    {d?.name}
                  </option>
                ))}
              </select>

              <DepartmentGallery departmentId={galleryDept} isAdmin={false} />
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default PatientDashboard;