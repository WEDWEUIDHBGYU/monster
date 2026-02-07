/**
 * Toast Notifications System
 * نظام إشعارات جميل بدلاً من alert() و showAlertDialog()
 */

class ToastNotification {
    constructor() {
        this.container = null;
        this.init();
    }

    init() {
        // إنشاء container للإشعارات إذا لم يكن موجوداً
        if (!document.querySelector('.toast-container')) {
            this.container = document.createElement('div');
            this.container.className = 'toast-container';
            document.body.appendChild(this.container);
        } else {
            this.container = document.querySelector('.toast-container');
        }
    }

    /**
     * عرض إشعار
     * @param {string} message - الرسالة
     * @param {string} type - نوع الإشعار: 'success', 'error', 'warning', 'info'
     * @param {object} options - خيارات إضافية
     */
    show(message, type = 'info', options = {}) {
        const {
            title = this.getDefaultTitle(type),
            duration = 5000,
            showClose = true,
            showProgress = true
        } = options;

        // إنشاء عنصر الإشعار
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        // الأيقونة حسب النوع
        const icon = this.getIcon(type);
        
        // محتوى الإشعار
        toast.innerHTML = `
            <div class="toast-icon">
                <i class="${icon}"></i>
            </div>
            <div class="toast-content">
                ${title ? `<div class="toast-title">${title}</div>` : ''}
                <div class="toast-message">${message}</div>
            </div>
            ${showClose ? '<button class="toast-close" aria-label="إغلاق"><i class="fas fa-times"></i></button>' : ''}
            ${showProgress ? '<div class="toast-progress-bar" style="animation-duration: ${duration}ms;"></div>' : ''}
        `;

        // إضافة للإشعارات
        this.container.appendChild(toast);

        // إغلاق عند الضغط على زر الإغلاق
        if (showClose) {
            const closeBtn = toast.querySelector('.toast-close');
            closeBtn.addEventListener('click', () => {
                this.hide(toast);
            });
        }

        // إغلاق تلقائي بعد المدة المحددة
        if (duration > 0) {
            setTimeout(() => {
                this.hide(toast);
            }, duration);
        }

        // إزالة الإشعار بعد انتهاء الأنيميشن
        toast.addEventListener('animationend', (e) => {
            if (e.animationName === 'toastSlideOut') {
                toast.remove();
            }
        });

        return toast;
    }

    /**
     * إخفاء إشعار
     */
    hide(toast) {
        if (toast && toast.parentNode) {
            toast.classList.add('hiding');
        }
    }

    /**
     * الحصول على الأيقونة حسب النوع
     */
    getIcon(type) {
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            warning: 'fas fa-exclamation-triangle',
            info: 'fas fa-info-circle'
        };
        return icons[type] || icons.info;
    }

    /**
     * الحصول على العنوان الافتراضي حسب النوع
     */
    getDefaultTitle(type) {
        const titles = {
            success: 'نجح',
            error: 'خطأ',
            warning: 'تحذير',
            info: 'معلومة'
        };
        return titles[type] || '';
    }

    // دوال مساعدة للأنواع المختلفة
    success(message, options = {}) {
        return this.show(message, 'success', options);
    }

    error(message, options = {}) {
        return this.show(message, 'error', options);
    }

    warning(message, options = {}) {
        return this.show(message, 'warning', options);
    }

    info(message, options = {}) {
        return this.show(message, 'info', options);
    }
}

// إنشاء instance عام
const toast = new ToastNotification();

// دالة مساعدة للاستخدام السريع
function showToast(message, type = 'info', options = {}) {
    return toast.show(message, type, options);
}

// دالة مساعدة لاستبدال showAlertDialog
async function showAlertDialog(message, options = {}) {
    const {
        title = 'معلومة',
        confirmText = 'حسناً',
        type = 'info'
    } = options;
    
    return toast.show(message, type, {
        title: title,
        duration: 5000
    });
}

// دالة مساعدة لاستبدال alert() القديم
function alert(message) {
    return toast.info(message, {
        title: 'تنبيه',
        duration: 5000
    });
}

// دالة showConfirmDialog - حوار تأكيد جميل بدلاً من confirm() الأصلي
async function showConfirmDialog(message, options = {}) {
    const {
        title = 'تأكيد العملية',
        confirmText = 'تأكيد',
        cancelText = 'إلغاء',
        type = 'warning' // يمكن أن تكون: success, error, warning, info
    } = options;

    return new Promise((resolve) => {
        // إنشاء الخلفية (Overlay)
        const backdrop = document.createElement('div');
        backdrop.className = 'confirm-dialog-backdrop';

        // إنشاء صندوق الحوار
        const dialog = document.createElement('div');
        dialog.className = `confirm-dialog ${type}`;

        dialog.innerHTML = `
            <div class="confirm-dialog-header">
                <div class="confirm-dialog-title">
                    <i class="fas fa-question-circle confirm-dialog-icon"></i>
                    <span>${title}</span>
                </div>
                <button class="confirm-dialog-close" aria-label="إغلاق">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="confirm-dialog-body">
                <p class="confirm-dialog-message">${message}</p>
            </div>
            <div class="confirm-dialog-footer">
                <button type="button" class="btn btn-secondary confirm-dialog-cancel">${cancelText}</button>
                <button type="button" class="btn btn-danger confirm-dialog-confirm">${confirmText}</button>
            </div>
        `;

        backdrop.appendChild(dialog);
        document.body.appendChild(backdrop);

        const confirmBtn = dialog.querySelector('.confirm-dialog-confirm');
        const cancelBtn = dialog.querySelector('.confirm-dialog-cancel');
        const closeBtn = dialog.querySelector('.confirm-dialog-close');

        // دالة تنظيف وإزالة العناصر
        const cleanup = (result) => {
            backdrop.classList.add('closing');
            setTimeout(() => {
                backdrop.remove();
            }, 200);
            document.removeEventListener('keydown', onKeyDown);
            resolve(result);
        };

        // إغلاق عند الضغط على ESC أو Enter
        const onKeyDown = (e) => {
            if (e.key === 'Escape') {
                cleanup(false);
            } else if (e.key === 'Enter') {
                cleanup(true);
            }
        };

        document.addEventListener('keydown', onKeyDown);

        // إغلاق عند الضغط على الخلفية
        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) {
                cleanup(false);
            }
        });

        // الأحداث للأزرار
        confirmBtn.addEventListener('click', () => cleanup(true));
        cancelBtn.addEventListener('click', () => cleanup(false));
        closeBtn.addEventListener('click', () => cleanup(false));

        // التركيز على زر التأكيد
        setTimeout(() => {
            confirmBtn.focus();
        }, 50);
    });
}

// حوار مخصص لإدخال نص (مثلاً سبب الرفض)
async function showPromptDialog(message, options = {}) {
    const {
        title = 'إدخال مطلوب',
        confirmText = 'تأكيد',
        cancelText = 'إلغاء',
        type = 'warning',
        placeholder = 'اكتب هنا...',
        initialValue = ''
    } = options;

    return new Promise((resolve) => {
        const backdrop = document.createElement('div');
        backdrop.className = 'confirm-dialog-backdrop';

        const dialog = document.createElement('div');
        dialog.className = `confirm-dialog ${type}`;

        dialog.innerHTML = `
            <div class="confirm-dialog-header">
                <div class="confirm-dialog-title">
                    <i class="fas fa-comment-dots confirm-dialog-icon"></i>
                    <span>${title}</span>
                </div>
                <button class="confirm-dialog-close" aria-label="إغلاق">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="confirm-dialog-body">
                <p class="confirm-dialog-message">${message}</p>
                <textarea class="form-textarea confirm-dialog-textarea" rows="4" placeholder="${placeholder}">${initialValue}</textarea>
            </div>
            <div class="confirm-dialog-footer">
                <button type="button" class="btn btn-secondary confirm-dialog-cancel">${cancelText}</button>
                <button type="button" class="btn btn-danger confirm-dialog-confirm">${confirmText}</button>
            </div>
        `;

        backdrop.appendChild(dialog);
        document.body.appendChild(backdrop);

        const confirmBtn = dialog.querySelector('.confirm-dialog-confirm');
        const cancelBtn = dialog.querySelector('.confirm-dialog-cancel');
        const closeBtn = dialog.querySelector('.confirm-dialog-close');
        const textarea = dialog.querySelector('.confirm-dialog-textarea');

        const cleanup = (result) => {
            backdrop.classList.add('closing');
            setTimeout(() => {
                backdrop.remove();
            }, 200);
            document.removeEventListener('keydown', onKeyDown);
            resolve(result);
        };

        const onKeyDown = (e) => {
            if (e.key === 'Escape') {
                cleanup(null);
            } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                // Ctrl+Enter لتأكيد السبب
                cleanup((textarea.value || '').trim() || null);
            }
        };

        document.addEventListener('keydown', onKeyDown);

        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) {
                cleanup(null);
            }
        });

        confirmBtn.addEventListener('click', () => {
            const value = (textarea.value || '').trim();
            cleanup(value || null);
        });

        const cancel = () => cleanup(null);
        cancelBtn.addEventListener('click', cancel);
        closeBtn.addEventListener('click', cancel);

        setTimeout(() => {
            textarea.focus();
            textarea.select();
        }, 50);
    });
}

// جعل الدوال متاحة عالمياً
if (typeof window !== 'undefined') {
    window.toast = toast;
    window.showToast = showToast;
    window.showAlertDialog = showAlertDialog;
    window.showConfirmDialog = showConfirmDialog;
    window.showPromptDialog = showPromptDialog;
}

// Export للاستخدام في Node.js إذا لزم الأمر
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ToastNotification, toast, showToast, showAlertDialog, alert, showConfirmDialog, showPromptDialog };
}

