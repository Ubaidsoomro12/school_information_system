import {
    LayoutDashboard,
    Users,
    GraduationCap,
    UserCog,
    BookOpen,
    ClipboardCheck,
    Wallet,
    Building2,
    Library,
    Bus,
    FileCheck,
    Package,
    Hotel,
    Trophy,
    CalendarDays,
    Wrench,
    Settings,
    ShieldCheck,
    Bell,
    MessageSquare,
    BarChart3,
    CalendarCheck,
    UserRound,
    CreditCard,
    Receipt,
    BookMarked,
    Clock,
    FileText,
    Truck,
    MapPin,
    ClipboardList,
    Activity,
    Megaphone,
    BriefcaseBusiness
} from "lucide-react";


export const dashboardConfig = {
    1: {
        roleId: 1,
        roleName: "Super Admin",
        portalName: "Super Admin Portal",
        // title: "Super Admin Dashboard",
        subtitle: "Manage and monitor the complete school informatio system.",
        welcomeMessage: "Welcome back, Super Admin!",
        themeColor: "#205b96",
        navigation: [
            { title: "Overview", path: "/super-admin/dashboard", icon: LayoutDashboard },
            { title: "School Management", path: "/super-admin/school-management", icon: Building2 },
            { title: "Role Management", path: "/super-admin/roles", icon: ShieldCheck },
            { title: "School Settings", path: "/super-admin/settings", icon: Building2 },
            { title: "System Modules", path: "/super-admin/modules", icon: BookOpen },
            { title: "Notifications", path: "/super-admin/notifications", icon: Bell },
            { title: "Reports & Analytics", path: "/super-admin/reports", icon: BarChart3 },
            { title: "System Configuration", path: "/super-admin/configuration", icon: Settings }
        ]
    },

    2: {
        roleId: 2,
        roleName: "Admin",
        portalName: "School Admin Portal",
        // title: "Admin Dashboard",
        // subtitle: "Manage daily school operations and administration.",
        welcomeMessage: "Welcome back, Administrator!",
        themeColor: "#205b96",
        navigation: [
            { title: "Overview", path: "/admin/dashboard", icon: LayoutDashboard },
            { title: "Students", path: "/admin/students", icon: GraduationCap },
            { title: "Teachers", path: "/admin/teachers", icon: Users },
            { title: "Staff Management", path: "/admin/staff", icon: UserCog },
            { title: "Classes & Sections", path: "/admin/classes", icon: BookOpen },
            { title: "Attendance", path: "/admin/attendance", icon: ClipboardCheck },
            { title: "Fees & Finance", path: "/admin/finance", icon: Wallet },
            { title: "School Reports", path: "/admin/reports", icon: BarChart3 },
            { title: "Settings", path: "/admin/settings", icon: Settings }
        ]
    },

    3: {
        roleId: 3,
        roleName: "HRMS",
        portalName: "Human Resource Portal",
        // title: "HRMS Dashboard",
        // subtitle: "Manage school employees, recruitment and human resources.",
        welcomeMessage: "Welcome to Human Resource Management!",
        themeColor: "#205b96",
        navigation: [
            { title: "Overview", path: "/hrms/dashboard", icon: LayoutDashboard },
            { title: "Employees", path: "/hrms/employees", icon: Users },
            { title: "Departments", path: "/hrms/departments", icon: Building2 },
            { title: "Recruitment", path: "/hrms/recruitment", icon: UserRound },
            { title: "Attendance", path: "/hrms/attendance", icon: Clock },
            { title: "Leave Management", path: "/hrms/leaves", icon: CalendarCheck },
            { title: "Payroll", path: "/hrms/payroll", icon: Wallet },
            { title: "Performance", path: "/hrms/performance", icon: BarChart3 },
            { title: "Reports", path: "/hrms/reports", icon: FileText }
        ]
    },

    5: {
        roleId: 5,
        roleName: "LMS",
        portalName: "Learning Management Portal",
        // title: "LMS Dashboard",
        // subtitle: "Manage digital learning, courses and educational resources.",
        welcomeMessage: "Welcome to the Learning Management System!",
        themeColor: "#205b96",
        navigation: [
            { title: "Overview", path: "/lms/dashboard", icon: LayoutDashboard },
            { title: "Courses", path: "/lms/courses", icon: BookOpen },
            { title: "Subjects", path: "/lms/subjects", icon: GraduationCap },
            { title: "Lessons", path: "/lms/lessons", icon: BookMarked },
            { title: "Assignments", path: "/lms/assignments", icon: ClipboardList },
            { title: "Learning Materials", path: "/lms/materials", icon: FileText },
            { title: "Assessments", path: "/lms/assessments", icon: ClipboardCheck },
            { title: "Progress Reports", path: "/lms/reports", icon: BarChart3 }
        ]
    },

    6: {
        roleId: 6,
        roleName: "Teacher",
        portalName: "Teacher Portal",
        // title: "Teacher Dashboard",
        // subtitle: "Manage classes, lessons, attendance and student performance.",
        welcomeMessage: "Welcome back, Teacher!",
        themeColor: "#205b96",
        navigation: [
            { title: "Overview", path: "/teacher/dashboard", icon: LayoutDashboard },
            { title: "My Classes", path: "/teacher/classes", icon: GraduationCap },
            { title: "My Students", path: "/teacher/students", icon: Users },
            { title: "Attendance", path: "/teacher/attendance", icon: ClipboardCheck },
            { title: "Lessons", path: "/teacher/lessons", icon: BookOpen },
            { title: "Assignments", path: "/teacher/assignments", icon: FileText },
            { title: "Examinations", path: "/teacher/examinations", icon: FileCheck },
            { title: "Timetable", path: "/teacher/timetable", icon: CalendarDays },
            { title: "Messages", path: "/teacher/messages", icon: MessageSquare }
        ]
    },

    7: {
        roleId: 7,
        roleName: "Student",
        portalName: "Student Portal",
        // title: "Student Dashboard",
        // subtitle: "Access your classes, assignments, results and learning activities.",
        welcomeMessage: "Welcome back, Student!",
        themeColor: "#205b96",
        navigation: [
            { title: "Overview", path: "/student/dashboard", icon: LayoutDashboard },
            { title: "My Courses", path: "/student/courses", icon: BookOpen },
            { title: "My Subjects", path: "/student/subjects", icon: GraduationCap },
            { title: "Assignments", path: "/student/assignments", icon: ClipboardList },
            { title: "Examinations", path: "/student/examinations", icon: FileCheck },
            { title: "Results", path: "/student/results", icon: BarChart3 },
            { title: "Attendance", path: "/student/attendance", icon: CalendarCheck },
            { title: "Fees", path: "/student/fees", icon: Wallet },
            { title: "Timetable", path: "/student/timetable", icon: CalendarDays }
        ]
    },

    8: {
        roleId: 8,
        roleName: "Parent",
        portalName: "Parent Portal",
        // title: "Parent Dashboard",
        // subtitle: "Monitor your child's academic progress and school activities.",
        welcomeMessage: "Welcome to the Parent Portal!",
        themeColor: "#205b96",
        navigation: [
            { title: "Overview", path: "/parent/dashboard", icon: LayoutDashboard },
            { title: "My Children", path: "/parent/children", icon: Users },
            { title: "Attendance", path: "/parent/attendance", icon: CalendarCheck },
            { title: "Academic Results", path: "/parent/results", icon: GraduationCap },
            { title: "Assignments", path: "/parent/assignments", icon: BookOpen },
            { title: "Fee Payments", path: "/parent/fees", icon: Wallet },
            { title: "School Notices", path: "/parent/notices", icon: Bell },
            { title: "Communication", path: "/parent/messages", icon: MessageSquare }
        ]
    },

    9: {
        roleId: 9,
        roleName: "Account & Finance",
        portalName: "Accounts & Finance Portal",
        // title: "Account & Finance Dashboard",
        // subtitle: "Manage school accounts, fee collection and financial records.",
        welcomeMessage: "Welcome to Accounts & Finance!",
        themeColor: "#205b96",
        navigation: [
            { title: "Overview", path: "/account-finance/dashboard", icon: LayoutDashboard },
            { title: "Fee Management", path: "/account-finance/fees", icon: Wallet },
            { title: "Fee Collection", path: "/account-finance/collection", icon: CreditCard },
            { title: "Expenses", path: "/account-finance/expenses", icon: Receipt },
            { title: "Income", path: "/account-finance/income", icon: Wallet },
            { title: "Payroll", path: "/account-finance/payroll", icon: Users },
            { title: "Accounts", path: "/account-finance/accounts", icon: BriefcaseBusiness },
            { title: "Financial Reports", path: "/account-finance/reports", icon: BarChart3 }
        ]
    },

    10: {
        roleId: 10,
        roleName: "Administration",
        portalName: "Administration Portal",
        // title: "Administration Dashboard",
        // subtitle: "Coordinate school administration and operational activities.",
        welcomeMessage: "Welcome to School Administration!",
        themeColor: "#205b96",
        navigation: [
            { title: "Overview", path: "/administration/dashboard", icon: LayoutDashboard },
            { title: "Office Management", path: "/administration/office", icon: Building2 },
            { title: "Staff Records", path: "/administration/staff", icon: Users },
            { title: "Admissions", path: "/administration/admissions", icon: GraduationCap },
            { title: "Documents", path: "/administration/documents", icon: FileText },
            { title: "Notices", path: "/administration/notices", icon: Megaphone },
            { title: "Visitor Records", path: "/administration/visitors", icon: UserRound },
            { title: "Reports", path: "/administration/reports", icon: BarChart3 }
        ]
    },

    11: {
        roleId: 11,
        roleName: "Library",
        portalName: "Library Management Portal",
        title: "Library Dashboard",
        subtitle: "Manage library books, members, lending and returns.",
        welcomeMessage: "Welcome to Library Management!",
        themeColor: "#205b96",
        navigation: [
            { title: "Overview", path: "/library/dashboard", icon: LayoutDashboard },
            { title: "Books", path: "/library/books", icon: BookOpen },
            { title: "Categories", path: "/library/categories", icon: Library },
            { title: "Members", path: "/library/members", icon: Users },
            { title: "Issue Books", path: "/library/issue", icon: BookMarked },
            { title: "Return Books", path: "/library/returns", icon: ClipboardCheck },
            { title: "Reservations", path: "/library/reservations", icon: CalendarCheck },
            { title: "Reports", path: "/library/reports", icon: BarChart3 }
        ]
    },

    12: {
        roleId: 12,
        roleName: "Transport",
        portalName: "Transport Management Portal",
        // title: "Transport Dashboard",
        // subtitle: "Manage school vehicles, routes, drivers and transport operations.",
        welcomeMessage: "Welcome to Transport Management!",
        themeColor: "#205b96",
        navigation: [
            { title: "Overview", path: "/transport/dashboard", icon: LayoutDashboard },
            { title: "Vehicles", path: "/transport/vehicles", icon: Bus },
            { title: "Routes", path: "/transport/routes", icon: MapPin },
            { title: "Drivers", path: "/transport/drivers", icon: Users },
            { title: "Students", path: "/transport/students", icon: GraduationCap },
            { title: "Fuel Records", path: "/transport/fuel", icon: Activity },
            { title: "Maintenance", path: "/transport/maintenance", icon: Wrench },
            { title: "Reports", path: "/transport/reports", icon: BarChart3 }
        ]
    },

    13: {
        roleId: 13,
        roleName: "Examination Controller",
        portalName: "Examination Portal",
        // title: "Examination Dashboard",
        // subtitle: "Manage examinations, schedules, marks and academic results.",
        welcomeMessage: "Welcome to Examination Management!",
        themeColor: "#205b96",
        navigation: [
            { title: "Overview", path: "/examination/dashboard", icon: LayoutDashboard },
            { title: "Examinations", path: "/examination/exams", icon: FileCheck },
            { title: "Exam Schedule", path: "/examination/schedule", icon: CalendarDays },
            { title: "Exam Rooms", path: "/examination/rooms", icon: Building2 },
            { title: "Date Sheets", path: "/examination/datesheets", icon: ClipboardList },
            { title: "Marks Entry", path: "/examination/marks", icon: FileText },
            { title: "Results", path: "/examination/results", icon: BarChart3 },
            { title: "Reports", path: "/examination/reports", icon: Activity }
        ]
    },

    14: {
        roleId: 14,
        roleName: "Inventory & Store",
        portalName: "Inventory Management Portal",
        // title: "Inventory Dashboard",
        // subtitle: "Manage school stock, supplies, purchases and assets.",
        welcomeMessage: "Welcome to Inventory Management!",
        themeColor: "#205b96",
        navigation: [
            { title: "Overview", path: "/inventory/dashboard", icon: LayoutDashboard },
            { title: "Items & Products", path: "/inventory/items", icon: Package },
            { title: "Categories", path: "/inventory/categories", icon: ClipboardList },
            { title: "Stock Management", path: "/inventory/stock", icon: BriefcaseBusiness },
            { title: "Purchases", path: "/inventory/purchases", icon: Wallet },
            { title: "Suppliers", path: "/inventory/suppliers", icon: Truck },
            { title: "Asset Management", path: "/inventory/assets", icon: Building2 },
            { title: "Reports", path: "/inventory/reports", icon: BarChart3 }
        ]
    },

    15: {
        roleId: 15,
        roleName: "Hostel",
        portalName: "Hostel Management Portal",
        // title: "Hostel Dashboard",
        // subtitle: "Manage hostel accommodation, rooms and student residents.",
        welcomeMessage: "Welcome to Hostel Management!",
        themeColor: "#205b96",
        navigation: [
            { title: "Overview", path: "/hostel/dashboard", icon: LayoutDashboard },
            { title: "Hostels", path: "/hostel/hostels", icon: Hotel },
            { title: "Rooms", path: "/hostel/rooms", icon: Building2 },
            { title: "Residents", path: "/hostel/residents", icon: Users },
            { title: "Room Allocation", path: "/hostel/allocation", icon: MapPin },
            { title: "Hostel Fees", path: "/hostel/fees", icon: Wallet },
            { title: "Complaints", path: "/hostel/complaints", icon: MessageSquare },
            { title: "Reports", path: "/hostel/reports", icon: BarChart3 }
        ]
    },

    17: {
        roleId: 17,
        roleName: "Sports",
        portalName: "Sports Management Portal",
        // title: "Sports Dashboard",
        // subtitle: "Manage school sports, teams, players and competitions.",
        welcomeMessage: "Welcome to Sports Management!",
        themeColor: "#205b96",
        navigation: [
            { title: "Overview", path: "/sports/dashboard", icon: LayoutDashboard },
            { title: "Sports Activities", path: "/sports/activities", icon: Activity },
            { title: "Teams", path: "/sports/teams", icon: Users },
            { title: "Players", path: "/sports/players", icon: GraduationCap },
            { title: "Competitions", path: "/sports/competitions", icon: Trophy },
            { title: "Events", path: "/sports/events", icon: CalendarDays },
            { title: "Facilities", path: "/sports/facilities", icon: Building2 },
            { title: "Reports", path: "/sports/reports", icon: BarChart3 }
        ]
    },

    18: {
        roleId: 18,
        roleName: "Events & Activities",
        portalName: "Events Management Portal",
        // title: "Events Dashboard",
        // subtitle: "Plan and coordinate school events, functions and activities.",
        welcomeMessage: "Welcome to Events & Activities!",
        themeColor: "#205b96",
        navigation: [
            { title: "Overview", path: "/events/dashboard", icon: LayoutDashboard },
            { title: "All Events", path: "/events/list", icon: CalendarDays },
            { title: "Create Event", path: "/events/create", icon: CalendarCheck },
            { title: "Activities", path: "/events/activities", icon: Activity },
            { title: "Participants", path: "/events/participants", icon: Users },
            { title: "Announcements", path: "/events/announcements", icon: Megaphone },
            { title: "Event Calendar", path: "/events/calendar", icon: CalendarDays },
            { title: "Reports", path: "/events/reports", icon: BarChart3 }
        ]
    },

    19: {
        roleId: 19,
        roleName: "Maintenance & Facilities",
        portalName: "Maintenance Portal",
        // title: "Maintenance Dashboard",
        // subtitle: "Manage school facilities, maintenance requests and repairs.",
        welcomeMessage: "Welcome to Maintenance Management!",
        themeColor: "#205b96",
        navigation: [
            { title: "Overview", path: "/maintenance/dashboard", icon: LayoutDashboard },
            { title: "Facilities", path: "/maintenance/facilities", icon: Building2 },
            { title: "Maintenance Requests", path: "/maintenance/requests", icon: ClipboardList },
            { title: "Work Orders", path: "/maintenance/work-orders", icon: Wrench },
            { title: "Equipment", path: "/maintenance/equipment", icon: Settings },
            { title: "Staff", path: "/maintenance/staff", icon: Users },
            { title: "Inspections", path: "/maintenance/inspections", icon: ClipboardCheck },
            { title: "Reports", path: "/maintenance/reports", icon: BarChart3 }
        ]
    }
};

export default dashboardConfig;