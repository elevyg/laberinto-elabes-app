import Image from "next/image"

export default async function WinePage({
  params,
}: {
  params: Promise<{ wineSlug: string }>
}) {
  const { wineSlug } = await params
  return (
    <div className="w-full flex justify-center">
      <Image
        src={`/${wineSlug}.png`}
        alt={wineSlug}
        width={768}
        height={4116}
        className="w-full md:w-2/3 h-auto"
      />
    </div>
  )
}
