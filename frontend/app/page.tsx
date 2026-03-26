import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-50 dark:bg-black px-4">
      <div className="text-center max-w-lg">
        <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50 mb-4">
          FreeScrum
        </h1>
        <p className="text-lg text-zinc-600 dark:text-zinc-400 mb-8">
          Open source scrum and task management tool for agile teams
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/login"
            className="px-6 py-3 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-medium rounded-md hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="px-6 py-3 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 font-medium rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
}
