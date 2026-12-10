export default function PublicPageFallback({ label }: { label: string }) {
  return (
    <div className="min-h-[55vh] bg-[#FFFCF3] px-6 py-14 text-[#4C5534] md:px-10 md:py-20" role="status" aria-label={`Loading ${label}`} aria-busy="true">
      <div className="mx-auto max-w-[1280px] animate-pulse motion-reduce:animate-none">
        <div className="h-2 w-16 rounded-full bg-[#B59A67]/45" />
        <div className="mt-7 h-12 w-[min(70%,430px)] rounded-xl bg-[#4C5534]/10" />
        <div className="mt-5 h-4 w-[min(85%,560px)] rounded-full bg-[#80755F]/10" />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          <div className="aspect-[4/3] rounded-[20px] bg-[#80755F]/8" />
          <div className="aspect-[4/3] rounded-[20px] bg-[#80755F]/8" />
          <div className="aspect-[4/3] rounded-[20px] bg-[#80755F]/8" />
        </div>
      </div>
    </div>
  );
}
