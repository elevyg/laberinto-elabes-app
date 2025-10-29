import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

const idToSlug = {
  "3rEFTGU55sMeCibPxFVRYB": "ARC_PS_23",
  nWibHX7iacWrSdCGEQYM6w: "ARC_RI_24",
  raRSSu3zBcLQo14v4YKKMf: "CEN_MT_23",
  "1WpAxJGEZ97vS9Wqy81fFh": "CEN_PN_23",
  bAMWTjeVmwByRakQNMJFzc: "CEN_SB_24",
  jkVEt1rTupEBFEVVNbLVtg: "TRU_NO_22",
  "55vTKitwrowEjaKgML9yM4": "TRU_SU_21",
}

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  const match = pathname.match(/\/([A-Za-z0-9_-]{22})/)
  const id = match ? match[1] : null

  if (!id) {
    return NextResponse.redirect(new URL("/", request.url))
  }

  const wineSlug = idToSlug[id as keyof typeof idToSlug]
  if (!wineSlug) {
    return NextResponse.redirect(new URL("/", request.url))
  }
  return NextResponse.redirect(new URL(`/${wineSlug}`, request.url))
}

export const config = {
  matcher: "/:id([A-Za-z0-9_-]{22})",
}
