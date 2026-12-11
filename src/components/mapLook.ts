/** Kartans stil, gemensam för jordgloben och kartan i appens ruttvy. */
export const MAP_STYLE = 'mapbox://styles/mapbox/standard'

/**
 * Mapbox Standard utan ortnamn, med varma färger på land och hav. Hur kartan i övrigt ser ut
 * styrs av ljuset (lightPreset), som följer sidans ljusläge.
 */
export const BASEMAP = {
  colorLand: '#fbf2b8',
  colorGreenspace: '#e6eba8',
  colorWater: '#a9dcea',
  showPlaceLabels: false,
  showRoadLabels: false,
  showTransitLabels: false,
  showPointOfInterestLabels: false,
  showAdminBoundaries: false,
}
