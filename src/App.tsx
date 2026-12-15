import { BrowserRouter, Route, Routes } from "react-router-dom";
import { DefaultProviders } from "./components/providers/default.tsx";
import AuthCallback from "./pages/auth/Callback.tsx";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";

// Client
import DashboardPage from "./pages/dashboard/page.tsx";
import NewOrderPage from "./pages/dashboard/new/page.tsx";
import OrderDetailPage from "./pages/dashboard/orders/page.tsx";

// Admin
import AdminHomePage from "./pages/admin/home/page.tsx";
import AdminOrdersListPage from "./pages/admin/orders-list/page.tsx";
import AdminOrderDetailPage from "./pages/admin/orders/page.tsx";
import AdminUsersPage from "./pages/admin/users/page.tsx";

// Account
import AccountPage from "./pages/account/page.tsx";

// Writer
import WriterPage from "./pages/writer/page.tsx";
import WriterOrderPage from "./pages/writer/orders/page.tsx";

// Blog + legal
import BlogPage from "./pages/blog/page.tsx";
import BlogPostPage from "./pages/blog/post/page.tsx";
import AdminBlogPage from "./pages/admin/blog/page.tsx";
import AdminBlogEditorPage from "./pages/admin/blog/editor/page.tsx";
import PenaltyShieldPrivacyPage from "./pages/penalty-shield-privacy/page.tsx";
import WhyChooseUsPage from "./pages/why-choose-us/page.tsx";
import ScrollManager from "./components/site/scroll-manager.tsx";

export default function App() {
  return (
    <DefaultProviders>
      <BrowserRouter>
        <ScrollManager />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth/callback" element={<AuthCallback />} />

          {/* Client dashboard */}
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/dashboard/new" element={<NewOrderPage />} />
          <Route path="/dashboard/orders/:orderId" element={<OrderDetailPage />} />

          {/* Admin */}
          <Route path="/admin" element={<AdminHomePage />} />
          <Route path="/admin/orders" element={<AdminOrdersListPage />} />
          <Route path="/admin/orders/:orderId" element={<AdminOrderDetailPage />} />
          <Route path="/admin/users" element={<AdminUsersPage />} />

          {/* Writer */}
          <Route path="/writer" element={<WriterPage />} />
          <Route path="/writer/orders/:orderId" element={<WriterOrderPage />} />

          {/* Account (all roles) */}
          <Route path="/account" element={<AccountPage />} />

          {/* Blog + legal */}
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<BlogPostPage />} />
          <Route path="/admin/blog" element={<AdminBlogPage />} />
          <Route path="/admin/blog/:postId" element={<AdminBlogEditorPage />} />
          <Route path="/penalty-shield-privacy" element={<PenaltyShieldPrivacyPage />} />
          <Route path="/why-choose-us" element={<WhyChooseUsPage />} />

          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </DefaultProviders>
  );
}
