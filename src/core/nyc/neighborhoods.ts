import { haversineMeters } from '../geo';
import type { LatLng } from '../types';

export type Borough = 'Manhattan' | 'Brooklyn' | 'Queens' | 'Bronx' | 'Staten Island';

export type Neighborhood = {
  name: string;
  borough: Borough;
  latitude: number;
  longitude: number;
};

/**
 * Approximate neighborhood centers for all five boroughs.
 *
 * V0 uses nearest-center assignment instead of real boundary polygons. It's
 * good enough to label photo clusters and count neighborhoods. Swap in
 * NYC's official Neighborhood Tabulation Areas (GeoJSON) when precision
 * starts to matter.
 */
export const NYC_NEIGHBORHOODS: readonly Neighborhood[] = [
  // Manhattan
  { name: 'Financial District', borough: 'Manhattan', latitude: 40.7075, longitude: -74.011 },
  { name: 'Battery Park City', borough: 'Manhattan', latitude: 40.7116, longitude: -74.0158 },
  { name: 'Governors Island', borough: 'Manhattan', latitude: 40.6895, longitude: -74.0168 },
  { name: 'Liberty Island', borough: 'Manhattan', latitude: 40.6892, longitude: -74.0445 },
  { name: 'Tribeca', borough: 'Manhattan', latitude: 40.7163, longitude: -74.0086 },
  { name: 'Chinatown', borough: 'Manhattan', latitude: 40.7158, longitude: -73.997 },
  { name: 'Lower East Side', borough: 'Manhattan', latitude: 40.715, longitude: -73.9843 },
  { name: 'SoHo', borough: 'Manhattan', latitude: 40.7233, longitude: -74.003 },
  { name: 'Nolita', borough: 'Manhattan', latitude: 40.7223, longitude: -73.9955 },
  { name: 'East Village', borough: 'Manhattan', latitude: 40.7265, longitude: -73.9815 },
  { name: 'Greenwich Village', borough: 'Manhattan', latitude: 40.7308, longitude: -73.9973 },
  { name: 'West Village', borough: 'Manhattan', latitude: 40.7358, longitude: -74.0036 },
  { name: 'Chelsea', borough: 'Manhattan', latitude: 40.7465, longitude: -74.0014 },
  { name: 'Hudson Yards', borough: 'Manhattan', latitude: 40.7536, longitude: -74.0007 },
  { name: 'Flatiron', borough: 'Manhattan', latitude: 40.7411, longitude: -73.9897 },
  { name: 'Gramercy', borough: 'Manhattan', latitude: 40.7368, longitude: -73.9845 },
  { name: 'Murray Hill', borough: 'Manhattan', latitude: 40.7479, longitude: -73.9757 },
  { name: 'Midtown', borough: 'Manhattan', latitude: 40.7549, longitude: -73.984 },
  { name: "Hell's Kitchen", borough: 'Manhattan', latitude: 40.7638, longitude: -73.9918 },
  { name: 'Roosevelt Island', borough: 'Manhattan', latitude: 40.7614, longitude: -73.951 },
  { name: 'Upper West Side', borough: 'Manhattan', latitude: 40.787, longitude: -73.9754 },
  { name: 'Central Park', borough: 'Manhattan', latitude: 40.7812, longitude: -73.9665 },
  { name: 'Upper East Side', borough: 'Manhattan', latitude: 40.7736, longitude: -73.9566 },
  { name: 'Morningside Heights', borough: 'Manhattan', latitude: 40.81, longitude: -73.9625 },
  { name: 'Harlem', borough: 'Manhattan', latitude: 40.8116, longitude: -73.9465 },
  { name: 'East Harlem', borough: 'Manhattan', latitude: 40.7957, longitude: -73.9389 },
  { name: 'Hamilton Heights', borough: 'Manhattan', latitude: 40.8236, longitude: -73.9496 },
  { name: 'Washington Heights', borough: 'Manhattan', latitude: 40.8417, longitude: -73.9394 },
  { name: 'Inwood', borough: 'Manhattan', latitude: 40.8677, longitude: -73.9212 },

  // Brooklyn
  { name: 'DUMBO', borough: 'Brooklyn', latitude: 40.7033, longitude: -73.9881 },
  { name: 'Brooklyn Heights', borough: 'Brooklyn', latitude: 40.696, longitude: -73.9933 },
  { name: 'Downtown Brooklyn', borough: 'Brooklyn', latitude: 40.6928, longitude: -73.9867 },
  { name: 'Cobble Hill', borough: 'Brooklyn', latitude: 40.6865, longitude: -73.9962 },
  { name: 'Carroll Gardens', borough: 'Brooklyn', latitude: 40.6795, longitude: -73.9991 },
  { name: 'Red Hook', borough: 'Brooklyn', latitude: 40.6734, longitude: -74.0083 },
  { name: 'Gowanus', borough: 'Brooklyn', latitude: 40.6733, longitude: -73.9903 },
  { name: 'Boerum Hill', borough: 'Brooklyn', latitude: 40.6848, longitude: -73.9845 },
  { name: 'Park Slope', borough: 'Brooklyn', latitude: 40.671, longitude: -73.9814 },
  { name: 'Prospect Heights', borough: 'Brooklyn', latitude: 40.6775, longitude: -73.9692 },
  { name: 'Prospect Park', borough: 'Brooklyn', latitude: 40.6602, longitude: -73.969 },
  { name: 'Windsor Terrace', borough: 'Brooklyn', latitude: 40.654, longitude: -73.9753 },
  { name: 'Fort Greene', borough: 'Brooklyn', latitude: 40.6892, longitude: -73.9742 },
  { name: 'Clinton Hill', borough: 'Brooklyn', latitude: 40.6897, longitude: -73.9661 },
  { name: 'Williamsburg', borough: 'Brooklyn', latitude: 40.7081, longitude: -73.9571 },
  { name: 'Greenpoint', borough: 'Brooklyn', latitude: 40.73, longitude: -73.954 },
  { name: 'Bushwick', borough: 'Brooklyn', latitude: 40.6944, longitude: -73.9213 },
  { name: 'Bedford-Stuyvesant', borough: 'Brooklyn', latitude: 40.6872, longitude: -73.9418 },
  { name: 'Crown Heights', borough: 'Brooklyn', latitude: 40.6694, longitude: -73.9422 },
  { name: 'Prospect Lefferts Gardens', borough: 'Brooklyn', latitude: 40.659, longitude: -73.951 },
  { name: 'Flatbush', borough: 'Brooklyn', latitude: 40.6409, longitude: -73.9613 },
  { name: 'Midwood', borough: 'Brooklyn', latitude: 40.6204, longitude: -73.96 },
  { name: 'Sunset Park', borough: 'Brooklyn', latitude: 40.6455, longitude: -74.0124 },
  { name: 'Bay Ridge', borough: 'Brooklyn', latitude: 40.6264, longitude: -74.0299 },
  { name: 'Dyker Heights', borough: 'Brooklyn', latitude: 40.6214, longitude: -74.0094 },
  { name: 'Borough Park', borough: 'Brooklyn', latitude: 40.6331, longitude: -73.9967 },
  { name: 'Bensonhurst', borough: 'Brooklyn', latitude: 40.6046, longitude: -73.9966 },
  { name: 'Gravesend', borough: 'Brooklyn', latitude: 40.5976, longitude: -73.9694 },
  { name: 'Sheepshead Bay', borough: 'Brooklyn', latitude: 40.5865, longitude: -73.9442 },
  { name: 'Brighton Beach', borough: 'Brooklyn', latitude: 40.5776, longitude: -73.9614 },
  { name: 'Coney Island', borough: 'Brooklyn', latitude: 40.5755, longitude: -73.9707 },
  { name: 'Marine Park', borough: 'Brooklyn', latitude: 40.6097, longitude: -73.9293 },
  { name: 'Flatlands', borough: 'Brooklyn', latitude: 40.6216, longitude: -73.9349 },
  { name: 'Canarsie', borough: 'Brooklyn', latitude: 40.6402, longitude: -73.906 },
  { name: 'Brownsville', borough: 'Brooklyn', latitude: 40.6629, longitude: -73.9097 },
  { name: 'East New York', borough: 'Brooklyn', latitude: 40.6663, longitude: -73.8822 },

  // Queens
  { name: 'Long Island City', borough: 'Queens', latitude: 40.7447, longitude: -73.9485 },
  { name: 'Astoria', borough: 'Queens', latitude: 40.7644, longitude: -73.9235 },
  { name: 'Sunnyside', borough: 'Queens', latitude: 40.7433, longitude: -73.9196 },
  { name: 'Woodside', borough: 'Queens', latitude: 40.7454, longitude: -73.9053 },
  { name: 'Jackson Heights', borough: 'Queens', latitude: 40.7557, longitude: -73.8831 },
  { name: 'LaGuardia Airport', borough: 'Queens', latitude: 40.7769, longitude: -73.874 },
  { name: 'Elmhurst', borough: 'Queens', latitude: 40.7362, longitude: -73.8783 },
  { name: 'Corona', borough: 'Queens', latitude: 40.745, longitude: -73.8642 },
  { name: 'Flushing Meadows Corona Park', borough: 'Queens', latitude: 40.74, longitude: -73.8407 },
  { name: 'Flushing', borough: 'Queens', latitude: 40.7675, longitude: -73.8331 },
  { name: 'College Point', borough: 'Queens', latitude: 40.787, longitude: -73.846 },
  { name: 'Whitestone', borough: 'Queens', latitude: 40.792, longitude: -73.809 },
  { name: 'Bayside', borough: 'Queens', latitude: 40.7629, longitude: -73.77 },
  { name: 'Douglaston', borough: 'Queens', latitude: 40.769, longitude: -73.747 },
  { name: 'Little Neck', borough: 'Queens', latitude: 40.763, longitude: -73.732 },
  { name: 'Glen Oaks', borough: 'Queens', latitude: 40.747, longitude: -73.711 },
  { name: 'Fresh Meadows', borough: 'Queens', latitude: 40.7335, longitude: -73.7801 },
  { name: 'Bellerose', borough: 'Queens', latitude: 40.724, longitude: -73.715 },
  { name: 'Queens Village', borough: 'Queens', latitude: 40.718, longitude: -73.742 },
  { name: 'Hollis', borough: 'Queens', latitude: 40.711, longitude: -73.762 },
  { name: 'Jamaica', borough: 'Queens', latitude: 40.7027, longitude: -73.789 },
  { name: 'St. Albans', borough: 'Queens', latitude: 40.69, longitude: -73.765 },
  { name: 'Laurelton', borough: 'Queens', latitude: 40.67, longitude: -73.747 },
  { name: 'Springfield Gardens', borough: 'Queens', latitude: 40.662, longitude: -73.762 },
  { name: 'JFK Airport', borough: 'Queens', latitude: 40.6413, longitude: -73.7781 },
  { name: 'Kew Gardens', borough: 'Queens', latitude: 40.714, longitude: -73.831 },
  { name: 'Forest Hills', borough: 'Queens', latitude: 40.7181, longitude: -73.8448 },
  { name: 'Rego Park', borough: 'Queens', latitude: 40.7258, longitude: -73.8625 },
  { name: 'Middle Village', borough: 'Queens', latitude: 40.7173, longitude: -73.881 },
  { name: 'Maspeth', borough: 'Queens', latitude: 40.723, longitude: -73.9126 },
  { name: 'Ridgewood', borough: 'Queens', latitude: 40.7044, longitude: -73.9018 },
  { name: 'Woodhaven', borough: 'Queens', latitude: 40.689, longitude: -73.858 },
  { name: 'Richmond Hill', borough: 'Queens', latitude: 40.6958, longitude: -73.8272 },
  { name: 'Ozone Park', borough: 'Queens', latitude: 40.6794, longitude: -73.8507 },
  { name: 'Howard Beach', borough: 'Queens', latitude: 40.6571, longitude: -73.843 },
  { name: 'Far Rockaway', borough: 'Queens', latitude: 40.6053, longitude: -73.755 },
  { name: 'Arverne', borough: 'Queens', latitude: 40.592, longitude: -73.798 },
  { name: 'Rockaway Beach', borough: 'Queens', latitude: 40.586, longitude: -73.811 },
  { name: 'Rockaway Park', borough: 'Queens', latitude: 40.58, longitude: -73.837 },
  { name: 'Jacob Riis Park', borough: 'Queens', latitude: 40.567, longitude: -73.876 },
  { name: 'Breezy Point', borough: 'Queens', latitude: 40.559, longitude: -73.925 },

  // Bronx
  { name: 'Mott Haven', borough: 'Bronx', latitude: 40.8091, longitude: -73.9229 },
  { name: 'Melrose', borough: 'Bronx', latitude: 40.824, longitude: -73.91 },
  { name: 'Morrisania', borough: 'Bronx', latitude: 40.829, longitude: -73.906 },
  { name: 'Concourse', borough: 'Bronx', latitude: 40.834, longitude: -73.92 },
  { name: 'Highbridge', borough: 'Bronx', latitude: 40.842, longitude: -73.926 },
  { name: 'Tremont', borough: 'Bronx', latitude: 40.847, longitude: -73.897 },
  { name: 'Belmont', borough: 'Bronx', latitude: 40.855, longitude: -73.888 },
  { name: 'Fordham', borough: 'Bronx', latitude: 40.861, longitude: -73.89 },
  { name: 'Bronx Park', borough: 'Bronx', latitude: 40.8506, longitude: -73.877 },
  { name: 'Norwood', borough: 'Bronx', latitude: 40.877, longitude: -73.879 },
  { name: 'Kingsbridge', borough: 'Bronx', latitude: 40.879, longitude: -73.905 },
  { name: 'Riverdale', borough: 'Bronx', latitude: 40.89, longitude: -73.912 },
  { name: 'Van Cortlandt Park', borough: 'Bronx', latitude: 40.897, longitude: -73.886 },
  { name: 'Wakefield', borough: 'Bronx', latitude: 40.894, longitude: -73.859 },
  { name: 'Williamsbridge', borough: 'Bronx', latitude: 40.879, longitude: -73.862 },
  { name: 'Co-op City', borough: 'Bronx', latitude: 40.874, longitude: -73.829 },
  { name: 'Pelham Bay Park', borough: 'Bronx', latitude: 40.87, longitude: -73.806 },
  { name: 'Pelham Bay', borough: 'Bronx', latitude: 40.85, longitude: -73.832 },
  { name: 'City Island', borough: 'Bronx', latitude: 40.847, longitude: -73.787 },
  { name: 'Morris Park', borough: 'Bronx', latitude: 40.852, longitude: -73.851 },
  { name: 'Parkchester', borough: 'Bronx', latitude: 40.837, longitude: -73.86 },
  { name: 'Soundview', borough: 'Bronx', latitude: 40.825, longitude: -73.868 },
  { name: 'Throgs Neck', borough: 'Bronx', latitude: 40.819, longitude: -73.817 },
  { name: 'Hunts Point', borough: 'Bronx', latitude: 40.812, longitude: -73.885 },

  // Staten Island
  { name: 'St. George', borough: 'Staten Island', latitude: 40.6437, longitude: -74.0776 },
  { name: 'Stapleton', borough: 'Staten Island', latitude: 40.627, longitude: -74.077 },
  { name: 'West Brighton', borough: 'Staten Island', latitude: 40.633, longitude: -74.115 },
  { name: 'Port Richmond', borough: 'Staten Island', latitude: 40.634, longitude: -74.137 },
  { name: "Mariners' Harbor", borough: 'Staten Island', latitude: 40.636, longitude: -74.159 },
  { name: 'Westerleigh', borough: 'Staten Island', latitude: 40.62, longitude: -74.136 },
  { name: 'Bulls Head', borough: 'Staten Island', latitude: 40.61, longitude: -74.162 },
  { name: 'Grasmere', borough: 'Staten Island', latitude: 40.605, longitude: -74.085 },
  { name: 'Todt Hill', borough: 'Staten Island', latitude: 40.6, longitude: -74.106 },
  { name: 'South Beach', borough: 'Staten Island', latitude: 40.589, longitude: -74.069 },
  { name: 'Dongan Hills', borough: 'Staten Island', latitude: 40.588, longitude: -74.096 },
  { name: 'Travis', borough: 'Staten Island', latitude: 40.592, longitude: -74.188 },
  { name: 'New Springville', borough: 'Staten Island', latitude: 40.585, longitude: -74.163 },
  { name: 'Freshkills Park', borough: 'Staten Island', latitude: 40.577, longitude: -74.188 },
  { name: 'Midland Beach', borough: 'Staten Island', latitude: 40.573, longitude: -74.093 },
  { name: 'New Dorp', borough: 'Staten Island', latitude: 40.573, longitude: -74.117 },
  { name: 'Oakwood', borough: 'Staten Island', latitude: 40.56, longitude: -74.118 },
  { name: 'Great Kills', borough: 'Staten Island', latitude: 40.554, longitude: -74.151 },
  { name: 'Great Kills Park', borough: 'Staten Island', latitude: 40.548, longitude: -74.124 },
  { name: 'Eltingville', borough: 'Staten Island', latitude: 40.544, longitude: -74.164 },
  { name: 'Annadale', borough: 'Staten Island', latitude: 40.54, longitude: -74.178 },
  { name: 'Huguenot', borough: 'Staten Island', latitude: 40.533, longitude: -74.193 },
  { name: 'Rossville', borough: 'Staten Island', latitude: 40.549, longitude: -74.215 },
  { name: 'Charleston', borough: 'Staten Island', latitude: 40.531, longitude: -74.231 },
  { name: 'Tottenville', borough: 'Staten Island', latitude: 40.509, longitude: -74.244 },
];

export type NeighborhoodMatch = {
  neighborhood: Neighborhood;
  distanceMeters: number;
};

/** Nearest neighborhood center within `maxMeters`, or null. */
export function nearestNeighborhood(
  point: LatLng,
  maxMeters: number,
  neighborhoods: readonly Neighborhood[] = NYC_NEIGHBORHOODS,
): NeighborhoodMatch | null {
  let best: NeighborhoodMatch | null = null;
  for (const n of neighborhoods) {
    // Cheap reject before the trig: 1° lat ≈ 111 km.
    if (Math.abs(n.latitude - point.latitude) * 111_000 > maxMeters) continue;
    const d = haversineMeters(point, n);
    if (d <= maxMeters && (best === null || d < best.distanceMeters)) {
      best = { neighborhood: n, distanceMeters: d };
    }
  }
  return best;
}
