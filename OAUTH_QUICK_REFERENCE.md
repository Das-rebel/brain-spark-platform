# 🔐 OAuth Quick Reference Card
# =============================

## 🎯 **ESSENTIAL INFORMATION**

### **Supabase Project**
- **URL**: https://supabase.com/dashboard/project/srjirjaldpdvsafsuyves
- **Redirect URI**: https://srjirjaldpdvsafsuyves.supabase.co/auth/v1/callback

### **Google Cloud Console**
- **URL**: https://console.cloud.google.com/
- **Project Type**: Web application
- **App Name**: Brain Spark Enhanced

---

## 📋 **5-MINUTE SETUP CHECKLIST**

### **Google Cloud Console (3 minutes)**
- [ ] Go to https://console.cloud.google.com/
- [ ] Select/Create project
- [ ] APIs & Services → Credentials
- [ ] Create OAuth 2.0 Client ID
- [ ] Application type: Web application
- [ ] Name: Brain Spark Enhanced
- [ ] Redirect URI: [copy from above]
- [ ] Copy Client ID and Secret

### **Supabase Configuration (2 minutes)**
- [ ] Go to Supabase Dashboard
- [ ] Authentication → Providers
- [ ] Edit Google provider
- [ ] Enable and paste credentials
- [ ] Save changes

---

## 🧪 **TEST IMMEDIATELY**

```bash
cd platforms/web
npm run dev
```

**Open**: http://localhost:5173  
**Test**: Click Sign In → Google OAuth

---

## ✅ **SUCCESS INDICATORS**

- Google OAuth popup appears
- User redirected back to app
- New user appears in Supabase Auth → Users
- Enhanced features accessible

---

*Quick Reference - Brain Spark Enhanced OAuth Setup*
