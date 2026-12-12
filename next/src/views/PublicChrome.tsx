import type { ReactNode } from "react";
import type { View } from "./context";

/** Header, mobile menu, newsletter strip, footer and floating buttons of the public site (from layouts/public.blade.php). */
export function PublicChrome({ view, children, hideNewsletter = false }: { view: View; children: ReactNode; hideNewsletter?: boolean }) {
  const { route, setting, site_image, user } = view;
  return (
<>

    
    <div id="toast" className="fixed top-5 left-5 bg-brand-DEFAULT text-white px-6 py-4 rounded-lg shadow-2xl transform -translate-x-full transition-transform duration-300 z-50 flex items-center gap-3" style={{ display: "none" }}>
        <i className="fas fa-check-circle text-brand-gold"></i>
        <span id="toast-message">تم بنجاح!</span>
    </div>

    
    <nav className="fixed w-full glass-effect shadow-sm z-40 transition-all duration-300" id="navbar">
        <div className="container mx-auto px-4 lg:px-6 py-3 lg:py-4">
            <div className="flex justify-between items-center">
                
                <a href={route("home")} className="flex items-center flex-shrink-0">
                    <img src={site_image("site_logo", "images/bright-path-logo.png")} alt="الطريق المشرق - Bright Path" className="h-20 sm:h-24 lg:h-32 w-auto" />
                </a>

                
                <div className="hidden lg:flex items-center gap-6 xl:gap-8">
                    <a href={route("home")} className="text-brand-text hover:text-brand-gold transition font-medium">الرئيسية</a>
                    <a href={route("about")} className="text-brand-textMuted hover:text-brand-gold transition">من نحن</a>
                    <a href={route("services")} className="text-brand-textMuted hover:text-brand-gold transition">خدماتنا</a>
                    <a href={route("assessments.index")} className="text-brand-textMuted hover:text-brand-gold transition">اختبارات الميول</a>
                    <a href={route("consultations.index")} className="text-brand-textMuted hover:text-brand-gold transition">استشارات فورية</a>
                    <a href={route("career-book.index")} className="text-brand-textMuted hover:text-brand-gold transition">مكتبتنا</a>
                    <a href={route("analysis-models.index")} className="text-brand-textMuted hover:text-brand-gold transition">نماذج التحليل</a>
                    <a href={route("contact")} className="text-brand-textMuted hover:text-brand-gold transition">تواصل معنا</a>
                </div>

                
                <div className="flex items-center gap-2 sm:gap-3">
                    {user ? (<>
                        <div className="hidden sm:block relative" id="user-dropdown-container">
                            <button id="user-dropdown-btn" className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition shadow-md hover:opacity-90 text-sm" style={{ backgroundColor: "#1F3A63", color: "white" }}>
                                <i className="fas fa-user-circle"></i>
                                <span className="hidden md:inline">{user?.name}</span>
                                <i className="fas fa-chevron-down text-xs"></i>
                            </button>
                            <div id="user-dropdown-menu" className="absolute left-0 mt-2 w-48 bg-white rounded-xl shadow-xl py-2 z-50 hidden">
                                {user?.role === "admin" ? (<>
                                    <a href={route("admin.dashboard")} className="block px-4 py-2 text-gray-700 hover:bg-gray-50">
                                        <i className="fas fa-tachometer-alt ml-2 text-brand-gold"></i> لوحة الإدارة
                                    </a>
                                </>) : user?.role === "consultant" ? (<>
                                    <a href={route("consultant.dashboard")} className="block px-4 py-2 text-gray-700 hover:bg-gray-50">
                                        <i className="fas fa-tachometer-alt ml-2 text-brand-gold"></i> لوحة المستشار
                                    </a>
                                </>) : (<>
                                    <a href={route("client.dashboard")} className="block px-4 py-2 text-gray-700 hover:bg-gray-50">
                                        <i className="fas fa-tachometer-alt ml-2 text-brand-gold"></i> لوحة التحكم
                                    </a>
                                    <a href={route("client.results")} className="block px-4 py-2 text-gray-700 hover:bg-gray-50">
                                        <i className="fas fa-chart-pie ml-2 text-brand-gold"></i> نتائجي
                                    </a>
                                    <a href={route("client.sessions")} className="block px-4 py-2 text-gray-700 hover:bg-gray-50">
                                        <i className="fas fa-calendar ml-2 text-brand-gold"></i> جلساتي
                                    </a>
                                </>)}
                                <hr className="my-2" />
                                <form method="POST" action={route("logout")}>
                                    
                                    <button type="submit" className="w-full text-right px-4 py-2 text-red-600 hover:bg-red-50">
                                        <i className="fas fa-sign-out-alt ml-2"></i> تسجيل الخروج
                                    </button>
                                </form>
                            </div>
                        </div>
                    </>) : (<>
                        <a href={route("register")} className="hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition hover:opacity-90 text-sm" style={{ backgroundColor: "#1F3A63", color: "white" }}>
                            <i className="fas fa-user-plus"></i>
                            <span>تسجيل جديد</span>
                        </a>
                        <a href={route("login")} className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition shadow-md pulse-gold hover:opacity-90 text-sm" style={{ backgroundColor: "#F8C524", color: "#1F3A63" }}>
                            <i className="fas fa-sign-in-alt"></i>
                            <span>دخول</span>
                        </a>
                    </>)}
                    
                    
                    <button id="mobile-menu-btn" className="lg:hidden w-10 h-10 flex items-center justify-center text-brand-dark focus:outline-none rounded-lg hover:bg-gray-100 transition">
                        <i className="fas fa-bars text-xl" id="mobile-menu-icon"></i>
                    </button>
                </div>
            </div>
        </div>
    </nav>
    
    
    <div className="mobile-menu-overlay lg:hidden" id="mobile-menu-overlay"></div>
    
    
    <div className="mobile-menu-drawer lg:hidden" id="mobile-menu-drawer">
        
        <div className="p-4 bg-gradient-to-l from-brand-DEFAULT to-brand-dark flex-shrink-0">
            <div className="flex justify-between items-center">
                <img src={site_image("site_logo", "images/bright-path-logo.png")} alt="الطريق المشرق - Bright Path" className="h-14 w-auto" />
                <button id="mobile-menu-close" className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white hover:bg-white/30 transition">
                    <i className="fas fa-times"></i>
                </button>
            </div>
        </div>
        
        
        <div className="flex-1 overflow-y-auto p-4 bg-white">
            <div className="space-y-1">
                <a href={route("home")} className="mobile-menu-link flex items-center gap-3 py-3 px-3 rounded-xl hover:bg-brand-gold/10 transition">
                    <div className="w-9 h-9 bg-brand-gold/20 rounded-lg flex items-center justify-center">
                        <i className="fas fa-home text-brand-gold text-sm"></i>
                    </div>
                    <span className="font-medium text-brand-dark">الرئيسية</span>
                </a>
                <a href={route("about")} className="mobile-menu-link flex items-center gap-3 py-3 px-3 rounded-xl hover:bg-brand-gold/10 transition">
                    <div className="w-9 h-9 bg-brand-DEFAULT/10 rounded-lg flex items-center justify-center">
                        <i className="fas fa-info-circle text-brand-DEFAULT text-sm"></i>
                    </div>
                    <span className="font-medium text-brand-dark">من نحن</span>
                </a>
                <a href={route("services")} className="mobile-menu-link flex items-center gap-3 py-3 px-3 rounded-xl hover:bg-brand-gold/10 transition">
                    <div className="w-9 h-9 bg-brand-orange/10 rounded-lg flex items-center justify-center">
                        <i className="fas fa-cogs text-brand-orange text-sm"></i>
                    </div>
                    <span className="font-medium text-brand-dark">خدماتنا</span>
                </a>
                <a href={route("assessments.index")} className="mobile-menu-link flex items-center gap-3 py-3 px-3 rounded-xl hover:bg-brand-gold/10 transition">
                    <div className="w-9 h-9 bg-green-500/10 rounded-lg flex items-center justify-center">
                        <i className="fas fa-clipboard-list text-green-600 text-sm"></i>
                    </div>
                    <span className="font-medium text-brand-dark">اختبارات الميول</span>
                </a>
                <a href={route("consultations.index")} className="mobile-menu-link flex items-center gap-3 py-3 px-3 rounded-xl hover:bg-brand-gold/10 transition">
                    <div className="w-9 h-9 bg-brand-gold/10 rounded-lg flex items-center justify-center">
                        <i className="fas fa-user-tie text-brand-gold text-sm"></i>
                    </div>
                    <span className="font-medium text-brand-dark">استشارات فورية</span>
                </a>
                <a href={route("career-book.index")} className="mobile-menu-link flex items-center gap-3 py-3 px-3 rounded-xl hover:bg-brand-gold/10 transition">
                    <div className="w-9 h-9 bg-purple-500/10 rounded-lg flex items-center justify-center">
                        <i className="fas fa-book text-purple-600 text-sm"></i>
                    </div>
                    <span className="font-medium text-brand-dark">مكتبتنا</span>
                </a>
                                <a href={route("analysis-models.index")} className="mobile-menu-link flex items-center gap-3 py-3 px-3 rounded-xl hover:bg-brand-gold/10 transition">
                                    <div className="w-9 h-9 bg-teal-500/10 rounded-lg flex items-center justify-center">
                                        <i className="fas fa-table text-teal-600 text-sm"></i>
                                    </div>
                                    <span className="font-medium text-brand-dark">نماذج التحليل</span>
                                </a>
                <a href={route("contact")} className="mobile-menu-link flex items-center gap-3 py-3 px-3 rounded-xl hover:bg-brand-gold/10 transition">
                    <div className="w-9 h-9 bg-blue-500/10 rounded-lg flex items-center justify-center">
                        <i className="fas fa-envelope text-blue-600 text-sm"></i>
                    </div>
                    <span className="font-medium text-brand-dark">تواصل معنا</span>
                </a>
            </div>
            
            
            <div className="mt-4 p-3 bg-gradient-to-l from-green-50 to-green-100 rounded-xl">
                <a href={`https://wa.me/${setting("whatsapp","966543494316")}`} target="_blank" className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <i className="fab fa-whatsapp text-white text-lg"></i>
                    </div>
                    <div>
                        <p className="text-xs text-gray-600">تواصل مباشر</p>
                        <p className="font-bold text-green-600 text-sm" dir="ltr">{setting("phone","+966 54 349 4316")}</p>
                    </div>
                </a>
            </div>
        </div>
        
        
        <div className="p-4 bg-gray-50 border-t border-gray-200 space-y-2 flex-shrink-0">
            {user ? (<>
                {user?.role === "admin" ? (<>
                    <a href={route("admin.dashboard")} className="mobile-menu-link flex items-center justify-center gap-2 py-3 rounded-xl font-medium shadow-lg transition text-sm" style={{ backgroundColor: "#1F3A63", color: "white" }}>
                        <i className="fas fa-tachometer-alt"></i>
                        <span>لوحة الإدارة</span>
                    </a>
                </>) : user?.role === "consultant" ? (<>
                    <a href={route("consultant.dashboard")} className="mobile-menu-link flex items-center justify-center gap-2 py-3 rounded-xl font-medium shadow-lg transition text-sm" style={{ backgroundColor: "#1F3A63", color: "white" }}>
                        <i className="fas fa-tachometer-alt"></i>
                        <span>لوحة المستشار</span>
                    </a>
                </>) : (<>
                    <a href={route("client.dashboard")} className="mobile-menu-link flex items-center justify-center gap-2 py-3 rounded-xl font-medium shadow-lg transition text-sm" style={{ backgroundColor: "#1F3A63", color: "white" }}>
                        <i className="fas fa-tachometer-alt"></i>
                        <span>لوحة التحكم</span>
                    </a>
                </>)}
                <form method="POST" action={route("logout")}>
                    
                    <button type="submit" className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-medium bg-red-100 text-red-700 hover:bg-red-200 transition text-sm">
                        <i className="fas fa-sign-out-alt"></i>
                        <span>تسجيل الخروج</span>
                    </button>
                </form>
            </>) : (<>
                <a href={route("register")} className="mobile-menu-link flex items-center justify-center gap-2 py-3 rounded-xl font-medium shadow-lg transition hover:opacity-90 text-sm" style={{ backgroundColor: "#1F3A63", color: "white" }}>
                    <i className="fas fa-user-plus"></i>
                    <span>تسجيل حساب جديد</span>
                </a>
                <a href={route("login")} className="mobile-menu-link flex items-center justify-center gap-2 py-3 rounded-xl font-medium shadow-lg transition hover:opacity-90 text-sm" style={{ backgroundColor: "#F8C524", color: "#1F3A63" }}>
                    <i className="fas fa-sign-in-alt"></i>
                    <span>تسجيل الدخول</span>
                </a>
            </>)}
        </div>
    </div>

    
    <main>
        {children}
    </main>

    
    {!hideNewsletter ? (<>
    <section className="py-12 lg:py-20 bg-brand-dark text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
            <i className="fas fa-graduation-cap absolute -top-10 -right-10 text-[150px] lg:text-[200px] transform rotate-12"></i>
            <i className="fas fa-compass absolute bottom-0 left-0 text-[150px] lg:text-[200px] transform -rotate-12"></i>
        </div>
        <div className="container mx-auto px-4 lg:px-6 relative z-10 text-center">
            <h2 className="text-2xl lg:text-4xl font-display font-bold mb-4">انضم إلى مجتمع الطريق المشرق</h2>
            <p className="text-gray-300 mb-6 lg:mb-8 max-w-lg mx-auto text-base lg:text-lg">اشترك ليصلك كل جديد من مقالات ونصائح مهنية وعروض حصرية</p>
            <form action={route("contact")} method="GET" className="flex flex-col sm:flex-row-reverse justify-center max-w-lg mx-auto gap-3">
                <input type="email" name="email" placeholder="أدخل بريدك الإلكتروني" className="w-full px-4 py-3 lg:px-6 lg:py-4 rounded-lg text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-gold" />
                <button type="submit" className="bg-brand-gold text-brand-dark px-6 py-3 lg:px-8 lg:py-4 rounded-lg font-bold hover:bg-white transition duration-300 whitespace-nowrap">
                    <i className="fas fa-paper-plane ml-2"></i>
                    اشترك الآن
                </button>
            </form>
        </div>
    </section>
    </>) : null}

    
    <footer className="bg-brand-navy text-white pt-12 lg:pt-16 pb-8">
        <div className="container mx-auto px-4 lg:px-6">
            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 mb-8 lg:mb-12">
                
                <div className="col-span-2 md:col-span-2 lg:col-span-1">
                    <a href={route("home")} className="inline-block mb-4 lg:mb-6">
                        <img src={site_image("site_logo", "images/bright-path-logo.png")} alt="الطريق المشرق - Bright Path" className="h-20 lg:h-28 w-auto" />
                    </a>
                    <p className="text-gray-400 leading-relaxed mb-4 lg:mb-6 text-sm lg:text-base">
                        الطريق المشرق للتدريب والتطوير - رواد في التدريب والتطوير المهني والإرشاد الوظيفي.
                    </p>
                    <div className="flex gap-3">
                        {setting("social_twitter","#") !== "#" ? (<>
                        <a href={setting("social_twitter","#")} target="_blank" className="w-9 h-9 lg:w-10 lg:h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-brand-gold transition text-sm">
                            <i className="fab fa-twitter"></i>
                        </a>
                        </>) : null}
                        {setting("social_instagram","#") !== "#" ? (<>
                        <a href={setting("social_instagram","#")} target="_blank" className="w-9 h-9 lg:w-10 lg:h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-brand-gold transition text-sm">
                            <i className="fab fa-instagram"></i>
                        </a>
                        </>) : null}
                        {setting("social_linkedin","#") !== "#" ? (<>
                        <a href={setting("social_linkedin","#")} target="_blank" className="w-9 h-9 lg:w-10 lg:h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-brand-gold transition text-sm">
                            <i className="fab fa-linkedin-in"></i>
                        </a>
                        </>) : null}
                    </div>
                </div>

                
                <div>
                    <h4 className="text-base lg:text-lg font-bold mb-4 lg:mb-6 text-brand-gold">روابط سريعة</h4>
                    <ul className="space-y-2 lg:space-y-3 text-gray-400 text-sm lg:text-base">
                        <li><a href={route("home")} className="hover:text-white transition">الرئيسية</a></li>
                        <li><a href={route("about")} className="hover:text-white transition">من نحن</a></li>
                        <li><a href={route("services")} className="hover:text-white transition">خدماتنا</a></li>
                        <li><a href={route("contact")} className="hover:text-white transition">تواصل معنا</a></li>
                    </ul>
                </div>

                
                <div>
                    <h4 className="text-base lg:text-lg font-bold mb-4 lg:mb-6 text-brand-gold">خدماتنا</h4>
                    <ul className="space-y-2 lg:space-y-3 text-gray-400 text-sm lg:text-base">
                        <li><a href={route("assessments.index")} className="hover:text-white transition">اختبارات الميول</a></li>
                        <li><a href={route("consultations.index")} className="hover:text-white transition">استشارات فورية</a></li>
                        <li><a href={route("analysis-models.index")} className="hover:text-white transition">نماذج التحليل</a></li>
                        <li><a href={route("career-book.index")} className="hover:text-white transition">مكتبتنا</a></li>
                    </ul>
                </div>

                
                <div className="col-span-2 md:col-span-1">
                    <h4 className="text-base lg:text-lg font-bold mb-4 lg:mb-6 text-brand-gold">تواصل معنا</h4>
                    <ul className="space-y-3 lg:space-y-4 text-gray-400 text-sm lg:text-base">
                        <li className="flex items-center gap-3">
                            <i className="fas fa-phone-alt text-brand-gold"></i>
                            <a href={`tel:${setting("phone","+966543494316")}`} className="hover:text-white transition" dir="ltr">{setting("phone","+966 54 349 4316")}</a>
                        </li>
                        <li className="flex items-center gap-3">
                            <i className="fab fa-whatsapp text-brand-gold"></i>
                            <a href={`https://wa.me/${setting("whatsapp","966543494316")}`} target="_blank" className="hover:text-white transition" dir="ltr">واتساب</a>
                        </li>
                        <li className="flex items-center gap-3">
                            <i className="fas fa-envelope text-brand-gold"></i>
                            <a href={`mailto:${setting("email","cs@thebrightbath.com")}`} className="hover:text-white transition text-xs lg:text-base">{setting("email","cs@thebrightbath.com")}</a>
                        </li>
                    </ul>
                </div>
            </div>

            <div className="border-t border-white/10 pt-6 lg:pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                <p className="text-gray-500 text-xs lg:text-sm text-center md:text-right">
                    &copy; {new Date().getFullYear()} {setting("copyright_text","الطريق المشرق للتدريب والتطوير. جميع الحقوق محفوظة.")}
                </p>
                <div className="flex gap-4 lg:gap-6 text-xs lg:text-sm text-gray-500">
                    <a href={route("privacy")} className="hover:text-white transition">سياسة الخصوصية</a>
                    <a href={route("terms")} className="hover:text-white transition">الشروط والأحكام</a>
                </div>
            </div>
        </div>
    </footer>

    
    <div className="fixed bottom-4 left-4 lg:bottom-6 lg:left-6 z-50 flex flex-col gap-2 lg:gap-3">
        
        <a href={`tel:${setting("phone","+966543494316")}`} className="group w-12 h-12 lg:w-14 lg:h-14 bg-brand-DEFAULT rounded-full flex items-center justify-center shadow-xl hover:scale-110 transition-all duration-300" title="اتصل بنا">
            <i className="fas fa-phone-alt text-white text-lg lg:text-xl"></i>
        </a>

        
        <a href={`https://wa.me/${setting("whatsapp","966543494316")}?text=${encodeURIComponent(setting("whatsapp_message","السلام عليكم، أرغب في الاستفسار عن خدماتكم"))}`} target="_blank" className="group w-14 h-14 lg:w-16 lg:h-16 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center shadow-xl hover:scale-110 transition-all duration-300 animate-bounce-slow relative" title="تواصل عبر الواتساب">
            <i className="fab fa-whatsapp text-white text-2xl lg:text-3xl"></i>
            <span className="absolute inset-0 rounded-full bg-green-400 animate-ping opacity-30"></span>
        </a>
    </div>

    
</>
  );
}
