import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

const idToSlug = {
  "3rEFTGU55sMeCibPxFVRYB": "ARC_PS_23",
  RgYuM3sfnnzCKeei4SPRow: "ARC_PS_25",
  nWibHX7iacWrSdCGEQYM6w: "ARC_RI_24",
  "89uJXDbmPAy3ZA6Yzyee9G": "ARC_RI_25",
  CZGJKeEhdwCKq89cs44mCR: "CCU_CS_24",
  raRSSu3zBcLQo14v4YKKMf: "CEN_MT_23",
  HDzjMMWFRakWMmhGk42HLK: "CEN_MT_24",
  "1WpAxJGEZ97vS9Wqy81fFh": "CEN_PN_23",
  HfH2RBRaEB9prxh5eJYAH6: "CEN_PN_25",
  bAMWTjeVmwByRakQNMJFzc: "CEN_SB_24",
  NtBw3FQ6rE8E1KGB2ZD19g: "CEN_SB_26",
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
