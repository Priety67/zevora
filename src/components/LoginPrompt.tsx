import Link from "next/link";
export default function LoginPrompt({ text = "Please log in to continue." }: { text?: string }) {
  return (
    <section className="mx-auto max-w-md px-4 py-20 text-center">
      <p className="text-ink/70">{text}</p>
      <div className="mt-6 flex justify-center gap-3"><Link href="/login" className="btn">Log in</Link><Link href="/register" className="btn-ghost">Create account</Link></div>
    </section>
  );
}
