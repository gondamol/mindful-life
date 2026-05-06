import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Terms · Mindful Life",
  description: "Terms of use for Mindful Life.",
};

export default function TermsPage() {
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
          <h1 className="text-lg font-bold">Terms of Use</h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <p className="text-sm text-gray-500 mb-6">
          By using Mindful Life, you agree to the terms below. They are short on purpose.
        </p>

        <h2 className="text-xl font-bold mb-2">1. Educational, not medical</h2>
        <p className="text-gray-300 mb-4">
          Mindful Life is an educational and self-coaching tool. It is not therapy, not medical
          advice, not a substitute for a licensed professional, and not an emergency service. If
          you are in crisis, please see our{" "}
          <Link href="/safety" className="text-purple-300 underline">
            safety page
          </Link>{" "}
          for resources.
        </p>

        <h2 className="text-xl font-bold mb-2">2. Use at your own risk</h2>
        <p className="text-gray-300 mb-4">
          Action plans, AI coach replies, courses, and habit suggestions are general guidance.
          You are responsible for deciding what is appropriate for your own life. Don't follow
          advice that conflicts with your physician's instructions, your existing therapy, or
          your common sense.
        </p>

        <h2 className="text-xl font-bold mb-2">3. AI content</h2>
        <p className="text-gray-300 mb-4">
          AI responses can be wrong, incomplete, or misleading. We try to keep prompts safe and
          grounded, but you should treat AI-generated text as a starting point for your own
          judgement, not an authority.
        </p>

        <h2 className="text-xl font-bold mb-2">4. Acceptable use</h2>
        <p className="text-gray-300 mb-4">
          Don't use the AI features to harm yourself or others, generate content that exploits
          minors, target individuals, or attempt to circumvent our safety prompts. We may rate-
          limit, restrict, or terminate access for abuse.
        </p>

        <h2 className="text-xl font-bold mb-2">5. Your content</h2>
        <p className="text-gray-300 mb-4">
          Your assessment data, journal entries, and coach conversations are yours. We don't
          sell them, and by default we don't even store them server-side — see our{" "}
          <Link href="/privacy" className="text-purple-300 underline">
            privacy page
          </Link>
          .
        </p>

        <h2 className="text-xl font-bold mb-2">6. Changes</h2>
        <p className="text-gray-300 mb-4">
          We may update these terms as the product evolves. Material changes will be communicated
          on this page and, where reasonable, by email to subscribers.
        </p>

        <h2 className="text-xl font-bold mb-2">7. Contact</h2>
        <p className="text-gray-300">
          Questions:{" "}
          <a className="text-purple-300 underline" href="mailto:hello@mindfullife.app">
            hello@mindfullife.app
          </a>
          .
        </p>

        <p className="text-xs text-gray-500 mt-10">
          These terms describe our intent and current practice. They are not legal advice.
        </p>
      </main>
    </div>
  );
}
