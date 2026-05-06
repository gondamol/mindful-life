import Link from "next/link";
import { ArrowLeft, AlertTriangle, Phone, Globe } from "lucide-react";

export const metadata = {
  title: "Safety · Mindful Life",
  description: "Crisis resources and safety guidance for Mindful Life users.",
};

export default function SafetyPage() {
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
          <h1 className="text-lg font-bold flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-yellow-400" /> Safety
          </h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 space-y-8">
        <section className="bg-red-950/40 border border-red-900/60 rounded-2xl p-6">
          <h2 className="text-xl font-bold mb-2">If you are in immediate danger</h2>
          <p className="text-red-100 leading-relaxed">
            Please contact a local emergency number right now, or ask a trusted person to sit
            with you while you call. Mindful Life is not an emergency service.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold mb-3">Crisis lines</h2>
          <ul className="space-y-3 text-gray-200 text-sm">
            <li className="bg-gray-950 border border-gray-800 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-orange-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Befrienders Kenya</p>
                  <a className="text-purple-300 underline" href="tel:+254722178177">
                    +254 722 178 177
                  </a>
                  <p className="text-xs text-gray-500 mt-1">
                    Confidential emotional support. Free to call from many networks in Kenya.
                  </p>
                </div>
              </div>
            </li>
            <li className="bg-gray-950 border border-gray-800 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <Globe className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Befrienders Worldwide</p>
                  <a
                    className="text-purple-300 underline"
                    href="https://befrienders.org"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    befrienders.org
                  </a>
                  <p className="text-xs text-gray-500 mt-1">
                    Searchable directory of helplines by country.
                  </p>
                </div>
              </div>
            </li>
            <li className="bg-gray-950 border border-gray-800 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <Globe className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">International Association for Suicide Prevention</p>
                  <a
                    className="text-purple-300 underline"
                    href="https://www.iasp.info/crisis-centres-helplines/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    iasp.info/crisis-centres-helplines
                  </a>
                  <p className="text-xs text-gray-500 mt-1">
                    Global crisis resource directory.
                  </p>
                </div>
              </div>
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold mb-3">When to use the AI coach — and when not to</h2>
          <p className="text-gray-300 mb-3">
            The Mindful Life AI coach is built for habit, focus, and screen-time support. It is
            not a therapist or doctor.
          </p>
          <p className="text-gray-300 mb-2">Please don't rely on the AI coach for:</p>
          <ul className="list-disc pl-6 text-gray-300 space-y-1">
            <li>Suicidal thoughts or self-harm.</li>
            <li>Active mental health crises.</li>
            <li>Domestic violence or unsafe living situations.</li>
            <li>Diagnosing depression, anxiety, ADHD, or any clinical condition.</li>
            <li>Medication, supplements, fasting plans, or anything physiological.</li>
          </ul>
          <p className="text-gray-300 mt-3">
            For any of those, please reach a qualified human being. The world has more of them
            than the apps would suggest.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold mb-3">A note on shame</h2>
          <p className="text-gray-300">
            If you've spent more time on screens than you'd like, you are not weak, broken, or
            uniquely undisciplined. Billions of dollars are spent every year making it hard to
            stop. Naming the problem is the first step. Doing one small thing today is the
            second.
          </p>
        </section>

        <section className="border-t border-gray-900 pt-6">
          <p className="text-xs text-gray-500">
            We update this page as we learn what helps. If you know of a crisis resource that
            should be listed here, please email{" "}
            <a className="text-purple-300 underline" href="mailto:hello@mindfullife.app">
              hello@mindfullife.app
            </a>
            .
          </p>
        </section>
      </main>
    </div>
  );
}
