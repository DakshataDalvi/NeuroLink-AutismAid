import { useState } from "react";
import { ExternalLink, MapPin, Search } from "lucide-react";
import LayoutShell from "@/components/LayoutShell";
import LoadingSpinner from "@/components/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface PlaceResult {
  name?: string;
  formatted_address?: string;
  rating?: number;
  user_ratings_total?: number;
  url?: string;
}

interface PlacesTextSearchRequest {
  query: string;
  location?: unknown;
  radius?: number;
}

declare global {
  interface Window {
    google?: {
      maps?: {
        Map: new (element: HTMLElement) => unknown;
        LatLng: new (lat: number, lng: number) => unknown;
        places?: {
          PlacesService: new (map: unknown) => {
            textSearch: (
              request: PlacesTextSearchRequest,
              callback: (results: PlaceResult[] | null, status: string) => void,
            ) => void;
          };
          PlacesServiceStatus: { OK: string };
        };
      };
    };
  }
}

const resourceCategories = [
  {
    title: "Early Signs",
    description: "Learn about developmental differences families may observe in communication, play, routines, and sensory responses.",
    href: "#early-signs",
  },
  {
    title: "Communication",
    description: "Explore supportive communication approaches including visuals, gestures, AAC, and simple language strategies.",
    href: "#communication",
  },
  {
    title: "Therapy",
    description: "Understand common therapy options such as speech therapy, occupational therapy, behavioral supports, and parent coaching.",
    href: "#therapy",
  },
  {
    title: "Education",
    description: "Find school-readiness ideas, classroom supports, inclusive education planning, and learning accommodations.",
    href: "#education",
  },
  {
    title: "Government Schemes",
    description: "Review disability support, documentation, benefits, and local services families can ask about in their region.",
    href: "#government-schemes",
  },
  {
    title: "Emergency Help",
    description: "Prepare crisis contacts, safety plans, sensory calming steps, and professional help pathways for urgent situations.",
    href: "#emergency-help",
  },
];

const supportTypes = ["Autism therapy centers", "Speech therapists", "Occupational therapists", "Special schools"];

const loadGoogleMaps = () =>
  new Promise<void>((resolve, reject) => {
    if (window.google?.maps?.places) {
      resolve();
      return;
    }

    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      reject(new Error("Add VITE_GOOGLE_MAPS_API_KEY to enable nearby support search."));
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>("script[data-google-maps='places']");
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("Google Maps could not load.")));
      return;
    }

    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.dataset.googleMaps = "places";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Google Maps could not load."));
    document.head.appendChild(script);
  });

const Resources = () => {
  const [supportType, setSupportType] = useState(supportTypes[0]);
  const [location, setLocation] = useState("");
  const [places, setPlaces] = useState<PlaceResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const searchPlaces = async () => {
    if (!location.trim()) {
      setError("Please enter a city, area, or pin code.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      await loadGoogleMaps();
      const container = document.createElement("div");
      const map = new window.google!.maps!.Map(container);
      const service = new window.google!.maps!.places!.PlacesService(map);

      service.textSearch({ query: `${supportType} near ${location}` }, (results, status) => {
        const ok = window.google?.maps?.places?.PlacesServiceStatus.OK;
        if (status !== ok || !results?.length) {
          setPlaces([]);
          setError("No nearby support results found. Try a broader location.");
          setLoading(false);
          return;
        }

        setPlaces(results.slice(0, 6));
        setLoading(false);
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to search nearby support.");
      setLoading(false);
    }
  };

  return (
    <LayoutShell title="Autism Resources" bgClass="bg-background">
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Autism Resources</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Educational links and nearby support search to help families find a starting point.
          </p>
        </div>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {resourceCategories.map((resource) => (
            <Card key={resource.title} className="bg-white/85 shadow-soft backdrop-blur-sm transition-all hover:-translate-y-1 hover:shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg">{resource.title}</CardTitle>
                <CardDescription>{resource.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild variant="outline">
                  <a href={resource.href}>
                    Learn More <ExternalLink className="h-4 w-4" />
                  </a>
                </Button>
              </CardContent>
            </Card>
          ))}
        </section>

        <Card className="bg-white/85 shadow-soft backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" /> Find Support Nearby
            </CardTitle>
            <CardDescription>Search for therapy centers, therapists, and schools using Google Maps Places.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 md:grid-cols-[220px_1fr_auto]">
              <select
                value={supportType}
                onChange={(event) => setSupportType(event.target.value)}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {supportTypes.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>
              <Input
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="Enter city, area, or pin code"
              />
              <Button onClick={searchPlaces} disabled={loading}>
                {loading ? <LoadingSpinner label="Searching" className="text-primary-foreground" /> : <><Search className="h-4 w-4" /> Search</>}
              </Button>
            </div>
            {error && <p className="rounded-md bg-destructive/10 p-3 text-sm font-medium text-destructive">{error}</p>}
            <div className="grid gap-3 md:grid-cols-2">
              {places.map((place, index) => (
                <div key={`${place.name}-${index}`} className="rounded-lg border bg-white/70 p-4">
                  <h3 className="font-bold text-foreground">{place.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{place.formatted_address || "Address unavailable"}</p>
                  {place.rating && (
                    <p className="mt-2 text-sm font-semibold text-foreground">
                      Rating {place.rating} ({place.user_ratings_total || 0} reviews)
                    </p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </LayoutShell>
  );
};

export default Resources;
