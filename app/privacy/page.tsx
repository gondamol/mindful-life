import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Privacy · Mindful Life",
  description: "What Mindful Life stores, what it doesn't, and how local-first privacy works.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-black text-white">
      <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link
            href="/"
            className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors"
            aria-label="Back to home"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-lg font-bold">Privacy</h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 prose prose-invert max-w-none">
        <h2 className="text-2xl font-bold mb-2">The short version</h2>
        <p className="text-gray-300">
          Mindful Life is local-first. By default, your assessment, action plans, habit
          check-ins, course progress, and coach conversations live on your device — not on our
          servers.
        </p>

        <h2 className="text-xl font-bold mt-8 mb-2">What stays on your device</h2>
        <ul className="list-disc pl-6 text-gray-300 space-y-1">
          <li>Your age and screen-time inputs.</li>
          <li>Your AI-generated action plan.</li>
          <li>Your habit check-ins, streaks, and notes.</li>
          <li>Your course progress and quiz scores.</li>
          <li>Your coach conversation history.</li>
        </ul>
        <p className="text-gray-400 text-sm mt-2">
          Clearing your browser data removes all of the above. Use the app's reset/clear buttons
          for finer-grained control.
        </p>

        <h2 className="text-xl font-bold mt-8 mb-2">What goes to our servers</h2>
        <ul className="list-disc pl-6 text-gray-300 space-y-1">
          <li>
            <strong>Email subscriptions</strong> — only when you explicitly enter your email and
            click subscribe. We store the email, the source page, and the assessment metadata you
            provided at the time, so we can send you a personalized plan.
          </li>
          <li>
            <strong>AI requests</strong> — the text of your action-plan inputs, coach messages,
            and lesson-helper inputs is sent to the configured AI provider (mock, NVIDIA, or
            another OpenAI-compatible provider) for processing. We do not store these requests on
            our own servers, but the provider's terms apply for in-flight processing.
          </li>
          <li>
            <strong>Account data</strong> — only if you sign in. Sign-in is optional today and
            stores your email, name, and subscription status in our Supabase database.
          </li>
        </ul>

        <h2 className="text-xl font-bold mt-8 mb-2">What we don't collect</h2>
        <ul className="list-disc pl-6 text-gray-300 space-y-1">
          <li>We don't run third-party trackers or analytics by default.</li>
          <li>We don't sell your data.</li>
          <li>We don't share your coach conversations with anyone.</li>
        </ul>

        <h2 className="text-xl font-bold mt-8 mb-2">Email</h2>
        <p className="text-gray-300">
          We send transactional email (your action plan, occasional product updates) only after
          you opt in. You can unsubscribe at any time using the link in any email or by emailing
          us at the address below.
        </p>

        <h2 className="text-xl font-bold mt-8 mb-2">AI providers</h2>
        <p className="text-gray-300">
          When AI features are configured, your prompts are sent to the configured upstream
          provider (e.g., NVIDIA NIM, OpenAI-compatible endpoint). Each provider has its own
          retention and data-use policy — please review the provider's terms if this matters to
          you. In development, the app defaults to a local mock that does not contact any third
          party.
        </p>

        <h2 className="text-xl font-bold mt-8 mb-2">Children</h2>
        <p className="text-gray-300">
          Mindful Life is not designed for children under 13. If a parent or guardian believes
          we've collected information from a child, please contact us and we will remove it.
        </p>

        <h2 className="text-xl font-bold mt-8 mb-2">Contact</h2>
        <p className="text-gray-300">
          Questions or requests:{" "}
          <a className="text-purple-300 underline" href="mailto:hello@mindfullife.app">
            hello@mindfullife.app
          </a>
          .
        </p>

        <p className="text-xs text-gray-500 mt-10">
          This page describes our intent and current practice. It is not legal advice.
        </p>
      </main>
    </div>
  );
}
