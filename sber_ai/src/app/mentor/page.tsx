"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bot, 
  Settings, 
  HelpCircle, 
  LogOut, 
  BookOpen, 
  Trophy, 
  Users,
  Search,
  Bell,
  ArrowLeft,
  CheckCircle2, 
  PlayCircle, 
  Clock, 
  Star, 
  Zap as ZapIcon, 
  BookOpen as BookIcon,
  MessageCircle,
  ChevronRight,
  RefreshCw,
  Lock,
  Calendar,
  Plus,
  Trash2,
  Check
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChatWindow } from "@/components/mentor/ChatWindow";
import { SimulationPanel } from "@/components/mentor/SimulationPanel";
import { LinuxServerSimulator } from "@/components/courses/LinuxServerSimulator";
import { VrAlgorithmsTrainer } from "@/components/courses/VrAlgorithmsTrainer";
import { WebSecurityLab } from "@/components/courses/WebSecurityLab";
import { AIBasicsLab } from "@/components/courses/AIBasicsLab";
import { MachineLearningLab } from "@/components/courses/MachineLearningLab";
import { NlpAndLlmLab } from "@/components/courses/NlpAndLlmLab";
import { CertificateButton } from "@/components/courses/CertificateButton";
import { api } from "@/lib/api";
import Logger from "@/lib/logger";
import { track } from "@/lib/analytics";
import { getAchievementState, unlockAchievement } from "@/lib/achievements";
import { toast } from "@/lib/toast";
import { getNotifications, markAllRead, countUnread, addNotification } from "@/lib/notifications";
import { applyThemeToDom, getThemeByKey, getThemeKeyFromStorage, setThemeKeyToStorage } from "@/lib/themes";

interface Course {
  id: string;
  title: string;
  level: string;
  lessons: number;
  time: string;
  image: string;
  progress: number;
}

interface Post {
  id?: string;
  user: string;
  text: string;
  time: string;
  likes: number;
  comments: number;
  avatar: string;
}

type KhpetRole = "student" | "teacher" | "curator";

type KhpetPostStatus = "approved" | "pending";

type AppSettings = {
  notifications: boolean;
};

interface KhpetPost extends Post {
  id: string;
  status: KhpetPostStatus;
}

interface KhpetEvent {
  id: string;
  title: string;
  startsAt: string;
  location: string;
}

export default function MentorPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("mentor");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [progress, setProgress] = useState(85);
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);
  const [courseScores, setCourseScores] = useState<Record<string, number>>({});
  const [courseCompleted, setCourseCompleted] = useState<Record<string, boolean>>({});
  const [communityPosts, setCommunityPosts] = useState<Post[]>([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(false);
  const [communitySpace, setCommunitySpace] = useState<"institution" | "khpet_pro">("institution");
  const [khpetRole, setKhpetRole] = useState<KhpetRole>("student");
  const [khpetApprovedPosts, setKhpetApprovedPosts] = useState<KhpetPost[]>([]);
  const [khpetPendingPosts, setKhpetPendingPosts] = useState<KhpetPost[]>([]);
  const [khpetEvents, setKhpetEvents] = useState<KhpetEvent[]>([]);
  const [khpetPostText, setKhpetPostText] = useState("");
  const [khpetPostError, setKhpetPostError] = useState<string | null>(null);
  const [khpetPostRetrying, setKhpetPostRetrying] = useState(false);
  const [khpetEventTitle, setKhpetEventTitle] = useState("");
  const [khpetEventStartsAt, setKhpetEventStartsAt] = useState("");
  const [khpetEventLocation, setKhpetEventLocation] = useState("");
  const [achievementUnlocked, setAchievementUnlocked] = useState(getAchievementState().unlocked);

  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const raw = localStorage.getItem("sber_user_settings_v1");
      const parsed = raw ? (JSON.parse(raw) as Partial<AppSettings>) : {};
      return {
        notifications: parsed.notifications !== false,
      };
    } catch {
      return { notifications: true };
    }
  });

  const [themeKey, setThemeKey] = useState(() => getThemeKeyFromStorage() ?? "classic-dark");

  const [notifications, setNotifications] = useState(() => getNotifications());

  useEffect(() => {
    try {
      const raw = localStorage.getItem("nexed_course_state");
      if (!raw) return;
      const parsed = JSON.parse(raw) as { scores?: Record<string, number>; completed?: Record<string, boolean> };
      if (parsed.scores) setCourseScores(parsed.scores);
      if (parsed.completed) setCourseCompleted(parsed.completed);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        "nexed_course_state",
        JSON.stringify({ scores: courseScores, completed: courseCompleted })
      );
    } catch {
      // ignore
    }
  }, [courseScores, courseCompleted]);

  useEffect(() => {
    if (Object.values(courseCompleted).some(Boolean)) {
      unlockAchievement("first_course").catch(() => undefined);
    }
  }, [courseCompleted]);

  useEffect(() => {
    const sync = () => {
      setAchievementUnlocked(getAchievementState().unlocked);
      setNotifications(getNotifications());
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const unreadCount = countUnread(notifications);

  useEffect(() => {
    try {
      localStorage.setItem("sber_user_settings_v1", JSON.stringify(settings));
    } catch {
      // ignore
    }
    document.documentElement.lang = "ru";
  }, [settings]);

  const setTheme = (key: string) => {
    setThemeKey(key);
    setThemeKeyToStorage(key);
    applyThemeToDom(getThemeByKey(key));
    toast("success", "Тема применена");
  };

  const updateSetting = (patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    toast("success", "Настройки применены");
  };

  const fetchInstitutionPosts = useCallback(async () => {
    setIsLoadingPosts(true);
    try {
      const result = await api.community.getPosts();
      if (result.success) {
        setCommunityPosts(result.data);
      }
    } catch (error) {
      Logger.error("Failed to fetch community posts in UI", error);
    } finally {
      setIsLoadingPosts(false);
    }
  }, []);

  const fetchKhpetPro = useCallback(async () => {
    setIsLoadingPosts(true);
    try {
      const [postsResult, eventsResult] = await Promise.all([
        api.khpetPro.getPosts(khpetRole),
        api.khpetPro.getEvents(),
      ]);
      if (postsResult?.success) {
        setKhpetApprovedPosts(postsResult.data.approved);
        setKhpetPendingPosts(postsResult.data.pending);
      }
      if (eventsResult?.success) {
        setKhpetEvents(eventsResult.data);
      }
    } catch (error) {
      Logger.error("Failed to fetch Khpet Pro data", error);
    } finally {
      setIsLoadingPosts(false);
    }
  }, [khpetRole]);

  useEffect(() => {
    if (activeTab !== "institution_community") return;
    if (communitySpace === "institution") {
      fetchInstitutionPosts();
      return;
    }
    fetchKhpetPro();
  }, [activeTab, communitySpace, fetchInstitutionPosts, fetchKhpetPro]);

  const submitKhpetPost = useCallback(async () => {
    const text = khpetPostText.trim();
    if (!text) return;
    setKhpetPostError(null);
    try {
      const result = await api.khpetPro.createPost({
        user: khpetRole === "student" ? "Студент" : khpetRole === "teacher" ? "Преподаватель" : "Куратор",
        text,
        avatar: khpetRole === "student" ? "S" : khpetRole === "teacher" ? "T" : "K",
        role: khpetRole,
      });
      if (result?.success) {
        setKhpetPostText("");
        await fetchKhpetPro();
        track("community_post_publish", { space: "khpet_pro", role: khpetRole });
        addNotification("Пост опубликован", "Ваш пост отправлен и обработан системой сообщества.");
        setNotifications(getNotifications());
        await unlockAchievement("first_post");
      } else {
        setKhpetPostError("Не удалось опубликовать пост. Попробуйте ещё раз.");
        track("community_post_error", { space: "khpet_pro", reason: "server_response" });
      }
    } catch (error) {
      Logger.error("Failed to create Khpet Pro post", error);
      setKhpetPostError("Ошибка публикации. Проверьте соединение и попробуйте ещё раз.");
      track("community_post_error", { space: "khpet_pro", reason: "exception" });
    }
  }, [fetchKhpetPro, khpetPostText, khpetRole]);

  const retryKhpetPost = useCallback(async () => {
    if (!khpetPostText.trim()) return;
    setKhpetPostRetrying(true);
    try {
      await submitKhpetPost();
    } finally {
      setKhpetPostRetrying(false);
    }
  }, [khpetPostText, submitKhpetPost]);

  const moderateKhpetPost = useCallback(async (action: "approve" | "delete", postId: string) => {
    if (khpetRole !== "teacher" && khpetRole !== "curator") return;
    try {
      const result = await api.khpetPro.moderate({ action, postId, role: khpetRole });
      if (result?.success) {
        await fetchKhpetPro();
      }
    } catch (error) {
      Logger.error("Failed to moderate Khpet Pro post", error);
    }
  }, [fetchKhpetPro, khpetRole]);

  const createKhpetEvent = useCallback(async () => {
    if (khpetRole !== "teacher" && khpetRole !== "curator") return;
    if (!khpetEventTitle.trim() || !khpetEventStartsAt.trim() || !khpetEventLocation.trim()) return;
    try {
      const result = await api.khpetPro.createEvent({
        title: khpetEventTitle.trim(),
        startsAt: new Date(khpetEventStartsAt).toISOString(),
        location: khpetEventLocation.trim(),
        role: khpetRole,
      });
      if (result?.success) {
        setKhpetEventTitle("");
        setKhpetEventStartsAt("");
        setKhpetEventLocation("");
        await fetchKhpetPro();
      }
    } catch (error) {
      Logger.error("Failed to create Khpet Pro event", error);
    }
  }, [fetchKhpetPro, khpetEventLocation, khpetEventStartsAt, khpetEventTitle, khpetRole]);

  const handleInteraction = () => {
    setProgress(prev => Math.min(prev + 0.1, 100));
  };

  const handleLogout = () => {
    router.push("/");
  };

  const renderContent = () => {
    if (activeCourse) {
      return (
        <div className="max-w-4xl mx-auto space-y-8 py-4">
          <button 
            onClick={() => setActiveCourse(null)}
            className="flex items-center gap-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-white font-bold transition-colors group"
          >
            <div className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 group-hover:bg-zinc-200 dark:group-hover:bg-zinc-700 transition-colors">
              <ArrowLeft size={18} />
            </div>
            Вернуться к курсам
          </button>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-10 space-y-8 shadow-xl"
          >
            <header className="flex items-center justify-between pb-8 border-b border-zinc-100 dark:border-zinc-800">
              <div>
                <h1 className="text-4xl font-black mb-2 tracking-tight">{activeCourse.title}</h1>
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 rounded-full bg-sber-green/10 text-sber-green text-[10px] font-black uppercase tracking-widest border border-sber-green/20">
                    Урок 1
                  </span>
                  <p className="text-zinc-500 font-bold text-sm uppercase tracking-tighter">Введение и базовые концепции</p>
                </div>
              </div>
              <div className="w-24 h-24 rounded-3xl sber-gradient-bg flex items-center justify-center text-5xl elevation-2">
                {activeCourse.image}
              </div>
            </header>

            {activeCourse.id === "linux_server" ? (
              <div className="space-y-6">
                <LinuxServerSimulator
                  onScoreChange={(s) => setCourseScores((prev) => ({ ...prev, [activeCourse.id]: s }))}
                  onCompleted={(c) => setCourseCompleted((prev) => ({ ...prev, [activeCourse.id]: c }))}
                />
                {courseCompleted[activeCourse.id] && (
                  <CertificateButton
                    productName="Сбер Наставник"
                    courseTitle={activeCourse.title}
                    studentName="Ученик"
                    score={courseScores[activeCourse.id] ?? 100}
                  />
                )}
              </div>
            ) : activeCourse.id === "vr_algorithms" ? (
              <div className="space-y-6">
                <VrAlgorithmsTrainer
                  onScoreChange={(s) => setCourseScores((prev) => ({ ...prev, [activeCourse.id]: s }))}
                  onCompleted={(c) => setCourseCompleted((prev) => ({ ...prev, [activeCourse.id]: c }))}
                />
                {courseCompleted[activeCourse.id] && (
                  <CertificateButton
                    productName="Сбер Наставник"
                    courseTitle={activeCourse.title}
                    studentName="Ученик"
                    score={courseScores[activeCourse.id] ?? 100}
                  />
                )}
              </div>
            ) : activeCourse.id === "web_security" ? (
              <div className="space-y-6">
                <WebSecurityLab
                  onScoreChange={(s) => setCourseScores((prev) => ({ ...prev, [activeCourse.id]: s }))}
                  onCompleted={(c) => setCourseCompleted((prev) => ({ ...prev, [activeCourse.id]: c }))}
                />
                {courseCompleted[activeCourse.id] && (
                  <CertificateButton
                    productName="Сбер Наставник"
                    courseTitle={activeCourse.title}
                    studentName="Ученик"
                    score={courseScores[activeCourse.id] ?? 100}
                  />
                )}
              </div>
            ) : activeCourse.id === "ai_basics" ? (
              <div className="space-y-6">
                <AIBasicsLab
                  onScoreChange={(s) => setCourseScores((prev) => ({ ...prev, [activeCourse.id]: s }))}
                  onCompleted={(c) => setCourseCompleted((prev) => ({ ...prev, [activeCourse.id]: c }))}
                />
                {courseCompleted[activeCourse.id] && (
                  <CertificateButton
                    productName="Сбер Наставник"
                    courseTitle={activeCourse.title}
                    studentName="Ученик"
                    score={courseScores[activeCourse.id] ?? 100}
                  />
                )}
              </div>
            ) : activeCourse.id === "ml" ? (
              <div className="space-y-6">
                <MachineLearningLab
                  onScoreChange={(s) => setCourseScores((prev) => ({ ...prev, [activeCourse.id]: s }))}
                  onCompleted={(c) => setCourseCompleted((prev) => ({ ...prev, [activeCourse.id]: c }))}
                />
                {courseCompleted[activeCourse.id] && (
                  <CertificateButton
                    productName="Сбер Наставник"
                    courseTitle={activeCourse.title}
                    studentName="Ученик"
                    score={courseScores[activeCourse.id] ?? 100}
                  />
                )}
              </div>
            ) : activeCourse.id === "nlp" ? (
              <div className="space-y-6">
                <NlpAndLlmLab
                  onScoreChange={(s) => setCourseScores((prev) => ({ ...prev, [activeCourse.id]: s }))}
                  onCompleted={(c) => setCourseCompleted((prev) => ({ ...prev, [activeCourse.id]: c }))}
                />
                {courseCompleted[activeCourse.id] && (
                  <CertificateButton
                    productName="Сбер Наставник"
                    courseTitle={activeCourse.title}
                    studentName="Ученик"
                    score={courseScores[activeCourse.id] ?? 100}
                  />
                )}
              </div>
            ) : (
              <div className="prose dark:prose-invert max-w-none">
                <h3 className="text-2xl font-black mb-6 tracking-tight">Что мы изучим?</h3>
                <p className="text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed mb-8">
                  Этот модуль предназначен для глубокого погружения в {activeCourse.title.toLowerCase()}.
                  Мы начнем с самых основ и постепенно перейдем к сложным архитектурам и практическим кейсам.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                  <div className="p-6 rounded-[32px] bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-700 hover:border-sber-green/30 transition-colors">
                    <h4 className="font-black mb-3 flex items-center gap-3 text-sber-green uppercase tracking-widest text-xs">
                      <div className="p-2 rounded-xl bg-sber-green/10">
                        <CheckCircle2 size={18} />
                      </div>
                      Теория
                    </h4>
                    <p className="text-sm text-zinc-500 leading-relaxed">
                      Основные определения, история развития и ключевые игроки рынка в области {activeCourse.title}.
                    </p>
                  </div>
                  <div className="p-6 rounded-[32px] bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-700 hover:border-sber-blue/30 transition-colors">
                    <h4 className="font-black mb-3 flex items-center gap-3 text-sber-blue uppercase tracking-widest text-xs">
                      <div className="p-2 rounded-xl bg-sber-blue/10">
                        <PlayCircle size={18} />
                      </div>
                      Практика
                    </h4>
                    <p className="text-sm text-zinc-500 leading-relaxed">
                      Настройка окружения, написание первого кода и запуск интерактивных симуляций.
                    </p>
                  </div>
                </div>

                <div className="bg-sber-green/5 border border-sber-green/20 p-8 rounded-[40px] relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-sber-green/10 rounded-full blur-3xl -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700" />
                  <h4 className="font-black text-sber-green uppercase tracking-[0.2em] text-[10px] mb-4">Текущее задание</h4>
                  <p className="font-bold text-xl mb-8 text-zinc-900 dark:text-white">
                    Изучите работу нейрона в симуляторе и напишите в чат наставнику &quot;Я готов к тесту&quot;.
                  </p>
                  <button
                    className="w-full py-4 sber-gradient-bg text-white font-black rounded-2xl hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
                    onClick={() => {
                      setActiveCourse(null);
                      setActiveTab("mentor");
                    }}
                  >
                    <ZapIcon size={20} />
                    ПЕРЕЙТИ К СИМУЛЯТОРУ
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      );
    }

    switch (activeTab) {
      case "mentor":
        return (
          <div className="max-w-7xl mx-auto space-y-8 py-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-12">
                <motion.header 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="mb-6"
                >
                  <h1 data-testid="mentor-title" className="text-5xl font-black mb-2 tracking-tighter">Ваш <span className="sber-gradient-text">Наставник</span> 👋</h1>
                  <p className="text-zinc-500 font-bold uppercase tracking-widest text-[10px]">Персональный ИИ-ассистент для глубокого обучения</p>
                </motion.header>
              </div>

              {/* Mentor Chat - DOMINANT ELEMENT */}
              <div className="lg:col-span-7 flex flex-col h-full space-y-8 min-h-[700px]">
                <div className="glass-card flex-1 flex flex-col overflow-hidden border-2 border-sber-green/30 shadow-2xl shadow-sber-green/10">
                  <ChatWindow />
                </div>
              </div>

              {/* Supporting Elements */}
              <div className="lg:col-span-5 flex flex-col gap-8 h-full">
                <div className="h-[400px]">
                  <SimulationPanel onInteraction={handleInteraction} />
                </div>
                
                <div className="grid grid-cols-1 gap-8">
                  <div className="glass-card p-8 shadow-sm group hover:border-sber-blue/30 transition-colors">
                    <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em] mb-6">Следующий урок</h4>
                    <div className="flex items-center gap-5">
                      <div className="w-14 h-14 rounded-2xl bg-sber-blue/10 text-sber-blue flex items-center justify-center elevation-1 group-hover:scale-110 transition-transform">
                        <BookOpen className="w-7 h-7" />
                      </div>
                      <div>
                        <p className="font-black text-lg tracking-tight">Нейронные сети</p>
                        <p className="text-xs font-bold text-zinc-400 uppercase tracking-tighter">Основы работы нейронов</p>
                      </div>
                    </div>
                  </div>
                  <div className="glass-card p-8 shadow-sm group hover:border-sber-green/30 transition-colors">
                    <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em] mb-6">Твой прогресс</h4>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-2xl font-black tracking-tighter text-sber-green">{progress.toFixed(1)}%</span>
                      <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Sber Level 1</span>
                    </div>
                    <div className="h-3 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden elevation-inner">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        className="h-full sber-gradient-bg shadow-lg shadow-sber-green/20" 
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      case "courses":
        return (
          <div className="max-w-7xl mx-auto space-y-8">
            <header>
              <h1 className="text-3xl font-bold mb-2">Библиотека курсов</h1>
              <p className="text-zinc-500">Выбирай направление и начинай обучение с ИИ.</p>
            </header>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  id: "linux_server",
                  title: "Linux Server Lab",
                  level: "Программа",
                  lessons: 8,
                  time: "6ч",
                  image: "🐧",
                  progress: courseCompleted["linux_server"] ? 100 : Math.round(courseScores["linux_server"] ?? 0),
                },
                {
                  id: "vr_algorithms",
                  title: "VR-тренажёр алгоритмов",
                  level: "Программа",
                  lessons: 6,
                  time: "4ч",
                  image: "🕶️",
                  progress: courseCompleted["vr_algorithms"] ? 100 : Math.round(courseScores["vr_algorithms"] ?? 0),
                },
                {
                  id: "web_security",
                  title: "Web Security Lab",
                  level: "Программа",
                  lessons: 7,
                  time: "5ч",
                  image: "🛡️",
                  progress: courseCompleted["web_security"] ? 100 : Math.round(courseScores["web_security"] ?? 0),
                },
                {
                  id: "ai_basics",
                  title: "Основы ИИ",
                  level: "Программа",
                  lessons: 10,
                  time: "3ч",
                  image: "🤖",
                  progress: courseCompleted["ai_basics"] ? 100 : Math.round(courseScores["ai_basics"] ?? 0),
                },
                {
                  id: "ml",
                  title: "Машинное обучение",
                  level: "Программа",
                  lessons: 12,
                  time: "4ч",
                  image: "🧠",
                  progress: courseCompleted["ml"] ? 100 : Math.round(courseScores["ml"] ?? 0),
                },
                {
                  id: "nlp",
                  title: "NLP и LLM",
                  level: "Программа",
                  lessons: 10,
                  time: "3ч",
                  image: "💬",
                  progress: courseCompleted["nlp"] ? 100 : Math.round(courseScores["nlp"] ?? 0),
                },
              ].map((course) => (
                <div key={course.id} className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden group hover:border-sber-green/50 transition-all">
                  <div className="h-32 bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center text-5xl group-hover:scale-110 transition-transform">
                    {course.image}
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-2 py-0.5 rounded-full bg-sber-green/10 text-sber-green text-[10px] font-bold uppercase">{course.level}</span>
                    </div>
                    <h3 className="font-bold text-lg mb-4">{course.title}</h3>
                    <div className="flex items-center gap-4 text-zinc-500 text-xs mb-6">
                      <span className="flex items-center gap-1"><BookIcon size={14} /> {course.lessons} уроков</span>
                      <span className="flex items-center gap-1"><Clock size={14} /> {course.time}</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-[10px] font-bold uppercase text-zinc-400">
                        <span>Прогресс</span>
                        <span>{course.progress}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                        <div className="h-full bg-sber-green" style={{ width: `${course.progress}%` }} />
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveCourse(course)}
                      className="w-full mt-6 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 font-bold text-sm hover:bg-sber-green hover:border-sber-green hover:text-white transition-all"
                    >
                      {course.progress > 0 ? "Продолжить" : "Начать"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case "institution_community":
        return (
          <div className="max-w-7xl mx-auto space-y-8">
            <header className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-bold mb-2">
                    {communitySpace === "institution" ? "Сообщество учебного заведения" : "Khpet Pro"}
                  </h1>
                  <p className="text-zinc-500">
                    {communitySpace === "institution"
                      ? "Эксклюзивная сеть для разработчиков и учеников Сбер Наставник."
                      : "Закрытое сообщество учебного заведения: роли, модерация и расписание."}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <select
                    value={khpetRole}
                    onChange={(e) => setKhpetRole(e.target.value as KhpetRole)}
                    className="h-11 px-4 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-sm font-bold"
                  >
                    <option value="student">Студент</option>
                    <option value="teacher">Преподаватель</option>
                    <option value="curator">Куратор</option>
                  </select>

                  <button
                    onClick={() => (communitySpace === "institution" ? fetchInstitutionPosts() : fetchKhpetPro())}
                    disabled={isLoadingPosts}
                    className="p-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:text-sber-green transition-all"
                  >
                    <RefreshCw size={20} className={isLoadingPosts ? "animate-spin" : ""} />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCommunitySpace("institution")}
                  className={
                    communitySpace === "institution"
                      ? "px-4 py-2 rounded-full bg-sber-green/10 text-sber-green text-xs font-black uppercase tracking-widest"
                      : "px-4 py-2 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 text-xs font-black uppercase tracking-widest"
                  }
                >
                  Сообщество
                </button>
                <button
                  onClick={() => setCommunitySpace("khpet_pro")}
                  className={
                    communitySpace === "khpet_pro"
                      ? "px-4 py-2 rounded-full bg-sber-green/10 text-sber-green text-xs font-black uppercase tracking-widest flex items-center gap-2"
                      : "px-4 py-2 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 text-xs font-black uppercase tracking-widest flex items-center gap-2"
                  }
                >
                  <Lock size={14} /> Khpet Pro
                </button>
              </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                {communitySpace === "institution" ? (
                  isLoadingPosts ? (
                    Array(3)
                      .fill(0)
                      .map((_, i) => (
                        <div key={i} className="glass-card p-6 animate-pulse space-y-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-zinc-200 dark:bg-zinc-800" />
                            <div className="h-4 w-24 bg-zinc-200 dark:bg-zinc-800 rounded" />
                          </div>
                          <div className="h-20 bg-zinc-100 dark:bg-zinc-900 rounded-xl" />
                        </div>
                      ))
                  ) : (
                    communityPosts.map((post, idx) => (
                      <div key={idx} className="glass-card p-6 shadow-sm">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-10 h-10 rounded-full bg-sber-green/10 flex items-center justify-center font-bold text-sber-green">
                            {post.avatar}
                          </div>
                          <div>
                            <p className="font-bold text-sm">{post.user}</p>
                            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">{post.time}</p>
                          </div>
                        </div>
                        <p className="text-zinc-600 dark:text-zinc-400 mb-6 leading-relaxed">{post.text}</p>
                        <div className="flex items-center gap-6 text-zinc-400 text-xs font-bold uppercase tracking-widest">
                          <button className="flex items-center gap-1 hover:text-sber-green transition-colors">
                            <Star size={14} /> {post.likes}
                          </button>
                          <button className="flex items-center gap-1 hover:text-sber-blue transition-colors">
                            <MessageCircle size={14} /> {post.comments}
                          </button>
                        </div>
                      </div>
                    ))
                  )
                ) : (
                  <div className="space-y-6">
                    <div className="glass-card p-6">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-2xl bg-sber-green/10 flex items-center justify-center text-sber-green">
                          <Lock size={18} />
                        </div>
                        <div className="flex-1">
                          <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Публикация</div>
                          <textarea
                            value={khpetPostText}
                            onChange={(e) => setKhpetPostText(e.target.value)}
                            placeholder={khpetRole === "student" ? "Напишите пост (уйдет на модерацию)" : "Напишите пост"}
                            className="w-full min-h-[100px] bg-zinc-100 dark:bg-zinc-800 rounded-2xl p-4 text-sm outline-none"
                          />
                          {khpetPostError && (
                            <div className="mt-3 p-4 rounded-2xl bg-red-500/10 border border-red-500/20">
                              <div className="text-sm font-bold text-red-600 dark:text-red-400">{khpetPostError}</div>
                              <button
                                onClick={retryKhpetPost}
                                disabled={khpetPostRetrying}
                                className="mt-3 px-4 py-2 rounded-xl bg-white/70 dark:bg-zinc-900/50 text-xs font-black uppercase tracking-widest text-red-600 dark:text-red-400 border border-red-500/20"
                              >
                                Повторить
                              </button>
                            </div>
                          )}
                          <div className="flex items-center justify-between mt-3">
                            <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                              {khpetRole === "student" ? "Статус: модерация" : "Статус: публикация"}
                            </div>
                            <button
                              onClick={submitKhpetPost}
                              aria-label="Опубликовать пост"
                              className="px-5 py-2.5 rounded-xl sber-gradient-bg text-white text-xs font-black uppercase tracking-widest"
                            >
                              <Plus size={14} className="inline-block mr-2" />
                              Опубликовать
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Публикации</div>
                      {isLoadingPosts ? (
                        <div className="glass-card p-6 animate-pulse h-24" />
                      ) : (
                        khpetApprovedPosts.map((post) => (
                          <div key={post.id} className="glass-card p-6 shadow-sm">
                            <div className="flex items-center justify-between gap-4 mb-3">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-sber-green/10 flex items-center justify-center font-bold text-sber-green">
                                  {post.avatar}
                                </div>
                                <div>
                                  <p className="font-bold text-sm">{post.user}</p>
                                  <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">{post.time}</p>
                                </div>
                              </div>
                              {(khpetRole === "teacher" || khpetRole === "curator") && (
                                <button
                                  onClick={() => moderateKhpetPost("delete", post.id)}
                                  className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:text-red-500 transition-colors"
                                >
                                  <Trash2 size={16} />
                                </button>
                              )}
                            </div>
                            <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{post.text}</p>
                          </div>
                        ))
                      )}
                    </div>

                    {(khpetRole === "teacher" || khpetRole === "curator") && (
                      <div className="space-y-4">
                        <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Модерация</div>
                        {khpetPendingPosts.length === 0 ? (
                          <div className="glass-card p-6 text-sm text-zinc-500">Нет постов на модерации.</div>
                        ) : (
                          khpetPendingPosts.map((post) => (
                            <div key={post.id} className="glass-card p-6 shadow-sm">
                              <div className="flex items-center justify-between gap-4 mb-3">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center font-bold text-zinc-500">
                                    {post.avatar}
                                  </div>
                                  <div>
                                    <p className="font-bold text-sm">{post.user}</p>
                                    <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">на модерации</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => moderateKhpetPost("approve", post.id)}
                                    className="p-2 rounded-xl bg-sber-green/10 text-sber-green hover:bg-sber-green hover:text-white transition-colors"
                                  >
                                    <Check size={16} />
                                  </button>
                                  <button
                                    onClick={() => moderateKhpetPost("delete", post.id)}
                                    className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:text-red-500 transition-colors"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                              </div>
                              <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{post.text}</p>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              <div className="space-y-6">
                {communitySpace === "institution" ? (
                  <div className="glass-card p-6 shadow-sm">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Закрытое сообщество</div>
                        <h3 className="font-black text-2xl mt-2 flex items-center gap-2">
                          <Lock size={22} className="text-sber-green" /> Khpet Pro
                        </h3>
                        <p className="text-sm text-zinc-500 mt-2">Роли: студент · преподаватель · куратор. Модерация и календарь занятий.</p>
                      </div>
                      <button
                        onClick={() => setCommunitySpace("khpet_pro")}
                        className="px-5 py-3 rounded-2xl sber-gradient-bg text-white text-xs font-black uppercase tracking-widest"
                      >
                        Войти
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="glass-card p-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-2xl bg-sber-green/10 flex items-center justify-center text-sber-green">
                        <Calendar size={18} />
                      </div>
                      <div>
                        <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Календарь занятий</div>
                        <div className="font-black">Расписание Khpet Pro</div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {khpetEvents.map((e) => (
                        <div key={e.id} className="p-4 rounded-2xl bg-zinc-100 dark:bg-zinc-800">
                          <div className="font-bold text-sm">{e.title}</div>
                          <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mt-1">
                            {new Date(e.startsAt).toLocaleString()}
                          </div>
                          <div className="text-xs text-zinc-500 mt-1">{e.location}</div>
                        </div>
                      ))}
                    </div>

                    {(khpetRole === "teacher" || khpetRole === "curator") && (
                      <div className="mt-5 space-y-3">
                        <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Добавить занятие</div>
                        <input
                          value={khpetEventTitle}
                          onChange={(e) => setKhpetEventTitle(e.target.value)}
                          placeholder="Тема занятия"
                          className="w-full h-11 px-4 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-sm font-bold"
                        />
                        <input
                          value={khpetEventStartsAt}
                          onChange={(e) => setKhpetEventStartsAt(e.target.value)}
                          placeholder="Дата и время (например 2026-04-02 18:00)"
                          className="w-full h-11 px-4 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-sm font-bold"
                        />
                        <input
                          value={khpetEventLocation}
                          onChange={(e) => setKhpetEventLocation(e.target.value)}
                          placeholder="Локация"
                          className="w-full h-11 px-4 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-sm font-bold"
                        />
                        <button
                          onClick={createKhpetEvent}
                          className="w-full py-3 rounded-2xl sber-gradient-bg text-white text-xs font-black uppercase tracking-widest"
                        >
                          <Plus size={14} className="inline-block mr-2" />
                          Создать
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <div className="glass-card p-6 shadow-sm">
                  <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-4">Тренды обучения</h4>
                  <div className="space-y-4">
                    {["#AI_Nexus", "#FutureLearning", "#SberMentor", "#DeepLearning", "#Robotics"].map((tag, idx) => (
                      <div key={idx} className="flex items-center justify-between group cursor-pointer">
                        <span className="text-sm font-bold text-zinc-600 dark:text-zinc-300 group-hover:text-sber-green transition-colors">{tag}</span>
                        <ChevronRight size={14} className="text-zinc-300" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      case "profile":
        return (
          <div className="max-w-2xl mx-auto space-y-8">
            <header>
              <h1 data-testid="profile-title" className="text-3xl font-bold mb-2">Профиль</h1>
              <p className="text-zinc-500">Данные профиля и быстрые действия.</p>
            </header>

            <div className="glass-card p-8">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-sber-green/10 flex items-center justify-center border-2 border-sber-green/20">
                  <span className="text-2xl font-bold text-sber-green">П</span>
                </div>
                <div>
                  <div className="text-xl font-black">Пользователь</div>
                  <div className="text-xs text-zinc-500">student@sber-mentor.local</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800">
                  <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Роль</div>
                  <div className="text-lg font-black mt-2">Ученик</div>
                </div>
                <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800">
                  <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Уведомления</div>
                  <div className="text-lg font-black mt-2">{settings.notifications ? "Включены" : "Выключены"}</div>
                </div>
              </div>

              <div className="mt-8">
                <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-4">Настройки</div>

                <div className="space-y-4">
                  <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-sm">Тема</p>
                      <p className="text-xs text-zinc-500">Зелёная или синяя</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setTheme("classic-dark")}
                        className={
                          themeKey === "classic-dark"
                            ? "px-4 py-2 rounded-xl bg-sber-green/10 text-sber-green text-xs font-black uppercase tracking-widest"
                            : "px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-500 text-xs font-black uppercase tracking-widest"
                        }
                      >
                        Зелёная
                      </button>
                      <button
                        onClick={() => setTheme("ocean-blue")}
                        className={
                          themeKey === "ocean-blue"
                            ? "px-4 py-2 rounded-xl bg-sber-green/10 text-sber-green text-xs font-black uppercase tracking-widest"
                            : "px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-500 text-xs font-black uppercase tracking-widest"
                        }
                      >
                        Синяя
                      </button>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-sm">Уведомления</p>
                      <p className="text-xs text-zinc-500">Тосты, индикаторы и звук достижений</p>
                    </div>
                    <button
                      onClick={() => updateSetting({ notifications: !settings.notifications })}
                      className={
                        settings.notifications
                          ? "w-12 h-6 rounded-full bg-sber-green relative"
                          : "w-12 h-6 rounded-full bg-zinc-200 dark:bg-zinc-700 relative"
                      }
                      aria-label="Переключить уведомления"
                    >
                      <span
                        className={
                          settings.notifications
                            ? "absolute top-1 right-1 w-4 h-4 rounded-full bg-white transition-all"
                            : "absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-all"
                        }
                      />
                    </button>
                  </div>
                </div>
              </div>

              
            </div>
          </div>
        );
      case "help":
        return (
          <div className="max-w-2xl mx-auto space-y-8">
            <header>
              <h1 className="text-3xl font-bold mb-2">Помощь</h1>
              <p className="text-zinc-500">Часто задаваемые вопросы и поддержка.</p>
            </header>

            <div className="space-y-4">
              {[
                "Как работает система прогресса?",
                "Как подключить GigaChat API?",
                "О программе XPAD для разработчиков",
                "Конфиденциальность и данные",
              ].map((q, idx) => (
                <div key={idx} className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-between cursor-pointer hover:border-sber-green/50 transition-all">
                  <span className="font-bold text-sm">{q}</span>
                  <ChevronRight size={18} className="text-zinc-400" />
                </div>
              ))}
            </div>
          </div>
        );
      case "achievements": {
        const items = [
          {
            id: "first_message" as const,
            title: "Первый диалог",
            desc: "Отправьте первое сообщение наставнику.",
            points: 100,
          },
          {
            id: "first_course" as const,
            title: "Первый сертификат",
            desc: "Завершите любую программу в курсах.",
            points: 200,
          },
          {
            id: "first_post" as const,
            title: "Первый пост",
            desc: "Опубликуйте пост в Khpet Pro.",
            points: 100,
          },
        ];

        const unlockedCount = items.filter((x) => achievementUnlocked[x.id]).length;
        const totalPoints = items.reduce((acc, x) => acc + x.points, 0);
        const earnedPoints = items.reduce((acc, x) => acc + (achievementUnlocked[x.id] ? x.points : 0), 0);
        const progressPct = Math.round((unlockedCount / items.length) * 100);

        return (
          <div className="max-w-3xl mx-auto space-y-8">
            <header>
              <h1 className="text-3xl font-bold mb-2">Достижения</h1>
              <p className="text-zinc-500">Получайте очки за активность и завершение программ.</p>
            </header>

            <div className="glass-card p-8">
              <div className="flex items-center justify-between gap-4 flex-col sm:flex-row">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Прогресс</div>
                  <div className="text-3xl font-black mt-2">{progressPct}%</div>
                  <div className="text-sm text-zinc-500 mt-1">
                    Очки: <span className="font-black text-zinc-900 dark:text-white">{earnedPoints}</span> / {totalPoints}
                  </div>
                </div>
                <div className="w-full sm:w-72">
                  <div className="h-3 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div className="h-full sber-gradient-bg" style={{ width: `${progressPct}%` }} />
                  </div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mt-2">
                    {unlockedCount} / {items.length} получено
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {items.map((a) => {
                const done = Boolean(achievementUnlocked[a.id]);
                return (
                  <div
                    key={a.id}
                    className={
                      done
                        ? "glass-card p-6 border border-sber-green/30"
                        : "glass-card p-6 border border-zinc-200 dark:border-zinc-800 opacity-80"
                    }
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-lg font-black">{a.title}</div>
                        <div className="text-sm text-zinc-500 mt-1">{a.desc}</div>
                      </div>
                      <div className={done ? "text-sber-green" : "text-zinc-400"}>
                        <Trophy size={20} />
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-5">
                      <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">+{a.points} XP</div>
                      <div
                        className={
                          done
                            ? "px-3 py-1 rounded-full bg-sber-green/10 text-sber-green text-[10px] font-black uppercase tracking-widest"
                            : "px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 text-[10px] font-black uppercase tracking-widest"
                        }
                      >
                        {done ? "Получено" : "В процессе"}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      }
      default:
        return <div className="flex items-center justify-center h-full text-zinc-400">Этот раздел находится в разработке...</div>;
    }
  };

  return (
    <div className="flex h-screen bg-zinc-50 dark:bg-zinc-950 font-sans text-zinc-900 dark:text-zinc-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 flex flex-col z-30">
        <div className="p-6 flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl sber-gradient-bg flex items-center justify-center">
              <Bot className="text-white w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-lg tracking-tight">Главная</span>
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Сбер Наставник</span>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest px-4 mb-4 mt-2">Обучение</div>
          <SidebarItem 
            icon={<Bot className="w-5 h-5" />} 
            label="Наставник" 
            active={activeTab === "mentor"} 
            onClick={() => setActiveTab("mentor")}
          />
          <SidebarItem 
            icon={<BookOpen className="w-5 h-5" />} 
            label="Курсы" 
            active={activeTab === "courses"} 
            onClick={() => setActiveTab("courses")}
          />
          <SidebarItem 
            icon={<Trophy className="w-5 h-5" />} 
            label="Достижения" 
            active={activeTab === "achievements"} 
            onClick={() => setActiveTab("achievements")}
          />
          <SidebarItem 
            icon={<Users className="w-5 h-5" />} 
            label="Сообщество учебного заведения" 
            active={activeTab === "institution_community"} 
            onClick={() => setActiveTab("institution_community")}
          />
          <SidebarItem 
            icon={<HelpCircle className="w-5 h-5" />} 
            label="Помощь" 
            active={activeTab === "help"} 
            onClick={() => setActiveTab("help")}
          />
        </nav>

        <div className="p-4 border-t border-zinc-100 dark:border-zinc-800">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 w-full p-3 rounded-xl text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-red-500 transition-all font-semibold text-sm"
          >
            <LogOut className="w-5 h-5" />
            Выйти
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="relative z-[60] h-20 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 px-8 flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1 max-w-xl">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input 
                type="text" 
                placeholder="Поиск по урокам и материалам..." 
                className="w-full bg-zinc-100 dark:bg-zinc-800 border-none rounded-xl py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-sber-green/20 focus:bg-white dark:focus:bg-zinc-950 transition-all"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-700 relative"
                aria-label="Открыть уведомления"
              >
                <Bell className="w-5 h-5" />
                {settings.notifications && unreadCount > 0 && (
                  <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-sber-green border-2 border-white dark:border-zinc-800" />
                )}
              </button>
              
              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[70]"
                  >
                    <button
                      aria-label="Закрыть уведомления"
                      onClick={() => setShowNotifications(false)}
                      className="absolute inset-0 bg-black/40"
                    />
                    <motion.div
                      initial={{ x: 24, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      exit={{ x: 24, opacity: 0 }}
                      className="absolute right-0 top-0 h-full w-[min(420px,100vw)] bg-white dark:bg-zinc-900 border-l border-zinc-200 dark:border-zinc-800 shadow-2xl"
                    >
                      <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                        <div>
                          <div className="font-black">Уведомления</div>
                          <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                            {unreadCount} непрочитанных
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            markAllRead();
                            setNotifications(getNotifications());
                          }}
                          className="px-4 py-2 rounded-xl bg-sber-green/10 text-sber-green text-xs font-black uppercase tracking-widest"
                        >
                          Прочитано всё
                        </button>
                      </div>

                      <div className="p-4 space-y-3 overflow-y-auto h-[calc(100%-88px)]">
                        {notifications.length === 0 ? (
                          <div className="text-sm text-zinc-500 p-4">Пока нет уведомлений.</div>
                        ) : (
                          notifications.map((n) => (
                            <div
                              key={n.id}
                              className={
                                n.read
                                  ? "p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/30 border border-zinc-200 dark:border-zinc-800 opacity-70"
                                  : "p-4 rounded-2xl bg-sber-green/5 border border-sber-green/20"
                              }
                            >
                              <div className="font-bold text-sm">{n.title}</div>
                              <div className="text-xs text-zinc-500 mt-1">{n.desc}</div>
                              <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mt-2">
                                {new Date(n.createdAt).toLocaleString()}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="h-10 w-px bg-zinc-100 dark:bg-zinc-800 mx-2" />
            
            <div className="relative">
              <button 
                onClick={() => setShowProfile(!showProfile)}
                className="flex items-center gap-3 pl-2 group"
                aria-label="Открыть меню пользователя"
              >
                <div className="flex flex-col items-end">
                  <span className="text-sm font-bold group-hover:text-sber-green transition-colors">Пользователь</span>
                  <span className="text-[10px] font-bold text-sber-green uppercase">Ученик</span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-sber-green/10 flex items-center justify-center border-2 border-sber-green/20 group-hover:border-sber-green transition-all">
                  <span className="font-bold text-sber-green">П</span>
                </div>
              </button>

              <AnimatePresence>
                {showProfile && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-3 w-64 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl z-[80] overflow-hidden"
                  >
                    <div className="p-6 text-center border-b border-zinc-100 dark:border-zinc-800">
                      <div className="w-16 h-16 rounded-2xl bg-sber-green/10 flex items-center justify-center border-2 border-sber-green/20 mx-auto mb-3">
                        <span className="text-2xl font-bold text-sber-green">П</span>
                      </div>
                      <p className="font-bold text-sm">Профиль ученика</p>
                      <p className="text-xs text-zinc-500">student@nexed.academy</p>
                    </div>
                    <div className="p-2">
                      <button
                        onClick={() => {
                          setActiveTab("profile");
                          setShowProfile(false);
                        }}
                        className="w-full p-3 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800 flex items-center gap-3 transition-colors text-sm font-bold text-zinc-600 dark:text-zinc-300"
                        data-testid="user-menu-profile"
                      >
                        <Users size={18} /> Профиль
                      </button>
                      <button onClick={() => {setActiveTab("profile"); setShowProfile(false);}} className="w-full p-3 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800 flex items-center gap-3 transition-colors text-sm font-bold text-zinc-600 dark:text-zinc-300" data-testid="user-menu-settings">
                        <Settings size={18} /> Настройки
                      </button>
                      
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Dashboard Area */}
        <div className="relative z-[10] flex-1 p-8 overflow-y-auto bg-zinc-50/30 dark:bg-zinc-950/30 backdrop-blur-sm">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}

function SidebarItem({ icon, label, active = false, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`
      flex items-center justify-start text-left gap-3 w-full p-3 rounded-xl font-semibold text-sm transition-all
      ${active 
        ? "bg-sber-green/10 text-sber-green" 
        : "text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white"}
    `}>
      {icon}
      {label}
    </button>
  );
}
