import { createBrowserRouter, redirect } from 'react-router'
import LangRoute from '@/components/LangRoute/LangRoute'
import Layout from '@/components/Layout/Layout'
import { detectLang } from '@/i18n/languages'
import AboutPage from '@/pages/AboutPage/AboutPage'
import CartPage from '@/pages/CartPage/CartPage'
import CheckoutPage from '@/pages/CheckoutPage/CheckoutPage'
import ContactsPage from '@/pages/ContactsPage/ContactsPage'
import DeliveryPage from '@/pages/DeliveryPage/DeliveryPage'
import FaqPage from '@/pages/FaqPage/FaqPage'
import FeedbackPage from '@/pages/FeedbackPage/FeedbackPage'
import HomePage from '@/pages/HomePage/HomePage'
import LegalPage from '@/pages/LegalPage/LegalPage'
import NotFoundPage from '@/pages/NotFoundPage/NotFoundPage'
import OrderConfirmationPage from '@/pages/OrderConfirmationPage/OrderConfirmationPage'
import PrivacyPage from '@/pages/PrivacyPage/PrivacyPage'
import ProductPage from '@/pages/ProductPage/ProductPage'
import SubCategoryPage from '@/pages/SubCategoryPage/SubCategoryPage'
import TermsPage from '@/pages/TermsPage/TermsPage'

// URL scheme: /<lang>/<page>. Path slugs are the same in every language;
// only the texts change.
//   /            → redirect to /<detected lang>
//   /cart        → redirect to /<detected lang>/cart (handled by LangRoute)
export const router = createBrowserRouter([
  { path: '/', loader: () => redirect(`/${detectLang()}`) },
  {
    path: '/:lang',
    element: <LangRoute />,
    children: [
      {
        element: <Layout />,
        children: [
          { index: true, element: <HomePage /> },
          { path: 'catalog/:subCategoryId', element: <SubCategoryPage /> },
          { path: 'product/:productId', element: <ProductPage /> },
          { path: 'cart', element: <CartPage /> },
          { path: 'checkout', element: <CheckoutPage /> },
          { path: 'order/:orderRef', element: <OrderConfirmationPage /> },
          { path: 'delivery', element: <DeliveryPage /> },
          { path: 'about', element: <AboutPage /> },
          { path: 'privacy', element: <PrivacyPage /> },
          { path: 'terms', element: <TermsPage /> },
          { path: 'faq', element: <FaqPage /> },
          { path: 'contacts', element: <ContactsPage /> },
          { path: 'legal', element: <LegalPage /> },
          // Feedback form — not in the menus; opened via the "Написать нам" button on the FAQ page.
          { path: 'feedback', element: <FeedbackPage /> },
          // Dev-only component showcase; the branch is removed from production builds.
          ...(import.meta.env.DEV
            ? [
                {
                  path: 'ui-kit',
                  lazy: async () => ({ Component: (await import('@/pages/UiKitPage/UiKitPage')).default }),
                },
              ]
            : []),
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])
