"use client";
export default function ErrorPage({reset}){
 return <main className="mx-auto max-w-xl p-10"><h1 className="text-3xl">Unable to load this page</h1><p className="my-4">Your connection may have been interrupted.</p><button className="demo-action" onClick={reset}>Try again</button></main>;
}
