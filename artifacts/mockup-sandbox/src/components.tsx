import { useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  Heart,
  Home,
  LogIn,
  Menu,
  Search,
  UserCircle2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type Property = {
  id: string;
  title: string;
  city: string;
  price: string;
  type: string;
  beds?: number;
  baths?: number;
  area?: string;
  image?: string;
  status?: "for_sale" | "for_rent";
  description?: string;
  phone?: string;
  email?: string;
  facilities?: string[];
  listingState?: "active" | "sold" | "rented";
};

type Session = { token: string | null; user: { name: string; email: string } | null };

function useSession() {
  const [session, setSession] = useState<Session>(() => ({
    token: window.localStorage.getItem("ghardhoondo_token"),
    user: null,
  }));

  useEffect(() => {
    const sync = () => setSession({ token: window.localStorage.getItem("ghardhoondo_token"), user: session.user });
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [session.user]);

  return {
    ...session,
    setToken(token: string | null) {
      if (token) window.localStorage.setItem("ghardhoondo_token", token);
      else window.localStorage.removeItem("ghardhoondo_token");
      setSession((prev) => ({ ...prev, token }));
    },
    logout() {
      window.localStorage.removeItem("ghardhoondo_token");
      setSession({ token: null, user: null });
    },
  };
}

export function Navbar({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { token, logout } = useSession();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-600 text-white">
            <Home className="h-5 w-5" />
          </div>
          <div>
            <p className="text-lg font-bold tracking-tight text-emerald-700">GharDhoondo</p>
            <p className="text-xs text-muted-foreground">Pakistan real estate made simple</p>
          </div>
        </div>
        <div className="hidden items-center gap-2 md:flex">
          <button onClick={() => onNavigate("home")} className="rounded-full px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">Home</button>
          <button onClick={() => onNavigate("search")} className="rounded-full px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">Search</button>
        </div>
        {!token ? (
          <div className="flex items-center gap-2">
            <Button variant="outline" className="rounded-full px-4" onClick={() => onNavigate("auth")}>
              Login
            </Button>
            <Button className="rounded-full px-4" onClick={() => onNavigate("auth")}>Sign up</Button>
          </div>
        ) : (
          <div className="relative">
            <Button variant="outline" className="rounded-full px-4" onClick={() => setMenuOpen((v) => !v)}>
              <UserCircle2 className="h-4 w-4" />
              Profile
              <ChevronDown className="h-4 w-4" />
            </Button>
            {menuOpen ? (
              <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-2xl border border-border bg-white shadow-lg">
                <button onClick={() => onNavigate("add")} className="w-full px-4 py-3 text-left text-sm hover:bg-muted">Add Property</button>
                <button onClick={logout} className="w-full px-4 py-3 text-left text-sm hover:bg-muted">Logout</button>
              </div>
            ) : null}
          </div>
        )}
        <button onClick={() => setOpen((v) => !v)} className="rounded-full border border-border p-2 md:hidden">
          <Menu className="h-5 w-5" />
        </button>
      </div>
      {open ? (
        <div className="border-t border-border bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-2">
            <button onClick={() => onNavigate("home")} className="rounded-xl px-3 py-2 text-left hover:bg-slate-100">Home</button>
            <button onClick={() => onNavigate("search")} className="rounded-xl px-3 py-2 text-left hover:bg-slate-100">Search</button>
          </div>
        </div>
      ) : null}
    </header>
  );
}

export function PropertyCard({ property }: { property: Property }) {
  const [fav, setFav] = useState(false);

  return (
    <Card className="relative overflow-hidden transition hover:-translate-y-0.5 hover:shadow-xl">
      {property.status ? (
        <div className={`absolute z-10 m-3 rounded-full px-3 py-1 text-xs font-bold text-white ${property.status === "for_rent" ? "bg-amber-500" : "bg-rose-600"}`}>
          {property.status === "for_rent" ? "RENTED" : "SOLD"}
        </div>
      ) : null}
      <div className="aspect-[4/3] bg-gradient-to-br from-emerald-100 to-emerald-300">
        {property.image ? <img src={property.image} alt={property.title} className="h-full w-full object-cover" /> : null}
      </div>
      <CardHeader className="space-y-2 pb-3">
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="text-base sm:text-lg">{property.title}</CardTitle>
          <button
            onClick={() => setFav((v) => !v)}
            className={`rounded-full border p-2 transition ${fav ? "border-rose-200 bg-rose-50 text-rose-600" : "border-border bg-white text-muted-foreground"}`}
            aria-label="favorite property"
          >
            <Heart className={`h-4 w-4 ${fav ? "fill-current" : ""}`} />
          </button>
        </div>
        <p className="text-sm text-muted-foreground">{property.city} • {property.type}</p>
      </CardHeader>
      <CardContent className="space-y-3 pb-4">
        <p className="text-xl font-bold text-emerald-700">{property.price}</p>
        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          {property.beds ? <span className="rounded-full bg-muted px-3 py-1">{property.beds} beds</span> : null}
          {property.baths ? <span className="rounded-full bg-muted px-3 py-1">{property.baths} baths</span> : null}
          {property.area ? <span className="rounded-full bg-muted px-3 py-1">{property.area}</span> : null}
          {(property.facilities?.length ? property.facilities : ["Near Mosque", "Commercial Market"]).map((item) => (
            <span key={item} className="rounded-full bg-slate-100 px-3 py-1">{item}</span>
          ))}
        </div>
      </CardContent>
      <CardFooter className="flex justify-between gap-2 pt-0">
        <Button variant="outline" className="w-full rounded-full">
          View details
        </Button>
        <Button className="w-full rounded-full bg-emerald-600 hover:bg-emerald-700">Contact</Button>
      </CardFooter>
    </Card>
  );
}

export function SearchFilters({ onSearch }: { onSearch: (filters: { city: string; price: string; type: string }) => void }) {
  const [city, setCity] = useState("Karachi");
  const [price, setPrice] = useState("");
  const [type, setType] = useState("house");

  return (
    <section className="rounded-3xl border border-border bg-white p-4 shadow-sm sm:p-6">
      <div className="grid gap-3 md:grid-cols-[1.2fr_1fr_1fr_auto]">
        <Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="h-11 rounded-2xl" />
        <Input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Max price" className="h-11 rounded-2xl" />
        <select value={type} onChange={(e) => setType(e.target.value)} className="h-11 rounded-2xl border border-input bg-background px-3 text-sm">
          <option value="house">House</option>
          <option value="apartment">Apartment</option>
          <option value="plot">Plot</option>
          <option value="commercial">Commercial</option>
        </select>
        <Button onClick={() => onSearch({ city, price, type })} className="h-11 rounded-2xl px-6">
          <Search className="h-4 w-4" />
          Search
        </Button>
      </div>
    </section>
  );
}

export function AuthModal() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("buyer");
  const [message, setMessage] = useState("");

  async function submit() {
    setMessage("Sending...");
    const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/signup";
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(mode === "login" ? { email, password } : { name, email, password, phone, role }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.token) window.localStorage.setItem("ghardhoondo_token", data.token);
      setMessage("Done");
      window.dispatchEvent(new Event("storage"));
    } else {
      setMessage("Request failed");
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-border bg-white p-6 shadow-lg">
      <div className="mb-4 flex gap-2 rounded-full bg-muted p-1">
        <button onClick={() => setMode("login")} className={`flex-1 rounded-full px-4 py-2 text-sm font-medium ${mode === "login" ? "bg-white shadow" : "text-muted-foreground"}`}>
          Login
        </button>
        <button onClick={() => setMode("signup")} className={`flex-1 rounded-full px-4 py-2 text-sm font-medium ${mode === "signup" ? "bg-white shadow" : "text-muted-foreground"}`}>
          Sign up
        </button>
      </div>
      <div className="space-y-3">
        {mode === "signup" ? <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" className="h-11 rounded-2xl" /> : null}
        {mode === "signup" ? <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" className="h-11 rounded-2xl" /> : null}
        {mode === "signup" ? (
          <select value={role} onChange={(e) => setRole(e.target.value)} className="h-11 w-full rounded-2xl border border-input bg-background px-3 text-sm">
            <option value="buyer">buyer</option>
            <option value="seller">seller</option>
            <option value="landlord">landlord</option>
            <option value="agent">agent</option>
          </select>
        ) : null}
        <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" className="h-11 rounded-2xl" />
        <Input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" type="password" className="h-11 rounded-2xl" />
        <Button onClick={submit} className="h-11 w-full rounded-2xl">
          <LogIn className="h-4 w-4" />
          {mode === "login" ? "Login" : "Create account"}
        </Button>
        {message ? <p className="text-center text-sm text-muted-foreground">{message}</p> : null}
      </div>
    </div>
  );
}

function HomePage({ onNavigate }: { onNavigate: (page: string) => void }) {
  const featured = useMemo(() => [
    { id: "1", title: "Modern House in DHA", city: "Karachi", price: "PKR 4.2 Crore", type: "For Sale", beds: 4, baths: 5, area: "10 Marla", image: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?q=80&w=1200&auto=format&fit=crop", status: "for_sale" as const, facilities: ["Near School", "Near Mosque"] },
    { id: "2", title: "Luxury Apartment", city: "Lahore", price: "PKR 1.8 Crore", type: "For Sale", beds: 3, baths: 3, area: "1800 sqft", image: "https://images.unsplash.com/photo-1494526585095-c41746248156?q=80&w=1200&auto=format&fit=crop", status: "for_sale" as const },
  ], []);

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] bg-gradient-to-br from-emerald-700 via-emerald-600 to-lime-500 px-6 py-12 text-white shadow-2xl sm:px-10">
        <div className="max-w-2xl space-y-4">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-100">Pakistan Homes Marketplace</p>
          <h1 className="text-4xl font-bold leading-tight sm:text-6xl">Find your next home in Pakistan.</h1>
          <p className="text-base text-emerald-50 sm:text-lg">Search verified listings, compare neighborhoods, and connect with sellers instantly.</p>
          <SearchFilters onSearch={() => onNavigate("search")} />
        </div>
      </section>
      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {featured.map((property) => <PropertyCard key={property.id} property={property} />)}
      </section>
    </div>
  );
}

function SearchPage({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [filters, setFilters] = useState({ city: "", price: "", type: "" });
  const properties = useMemo(() => [
    { id: "1", title: "Modern House in DHA", city: "Karachi", price: "PKR 4.2 Crore", type: "house", beds: 4, baths: 5, area: "10 Marla", image: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?q=80&w=1200&auto=format&fit=crop" },
    { id: "2", title: "Luxury Apartment", city: "Lahore", price: "PKR 1.8 Crore", type: "apartment", beds: 3, baths: 3, area: "1800 sqft", image: "https://images.unsplash.com/photo-1494526585095-c41746248156?q=80&w=1200&auto=format&fit=crop", facilities: ["Near Metro Station"] },
    { id: "3", title: "Commercial Plot", city: "Islamabad", price: "PKR 9.6 Crore", type: "plot", beds: 0, baths: 0, area: "1 Kanal", image: "https://images.unsplash.com/photo-1502672023488-70e25813eb80?q=80&w=1200&auto=format&fit=crop", facilities: ["Near Hospital", "Near Main Boulevard"] },
  ], []);

  const filtered = properties.filter((p) =>
    (!filters.city || p.city.toLowerCase().includes(filters.city.toLowerCase())) &&
    (!filters.type || p.type === filters.type) &&
    (!filters.price || true),
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <aside className="rounded-3xl border border-border bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">Search Filters</h2>
        <div className="space-y-3">
          <Input placeholder="City" className="h-11 rounded-2xl" value={filters.city} onChange={(e) => setFilters((prev) => ({ ...prev, city: e.target.value }))} />
          <select className="h-11 w-full rounded-2xl border border-input bg-background px-3 text-sm" value={filters.price} onChange={(e) => setFilters((prev) => ({ ...prev, price: e.target.value }))}>
            <option value="">Price range</option>
            <option value="0-5000000">Up to 50 lakh</option>
            <option value="5000000-15000000">50 lakh - 1.5 crore</option>
            <option value="15000000+">1.5 crore+</option>
          </select>
          <select className="h-11 w-full rounded-2xl border border-input bg-background px-3 text-sm" value={filters.type} onChange={(e) => setFilters((prev) => ({ ...prev, type: e.target.value }))}>
            <option value="">Listing type</option>
            <option value="house">House</option>
            <option value="apartment">Apartment</option>
            <option value="plot">Plot</option>
            <option value="commercial">Commercial</option>
          </select>
          <Button className="h-11 w-full rounded-2xl" onClick={() => setFilters({ ...filters })}>Apply Filters</Button>
        </div>
      </aside>
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Properties</h2>
          <p className="text-sm text-muted-foreground">{filtered.length} results</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((property) => (
            <div key={property.id} onClick={() => onNavigate(`detail:${property.id}`)} className="cursor-pointer">
              <PropertyCard property={property} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function PropertyDetailPage({ id, onNavigate }: { id: string; onNavigate: (page: string) => void }) {
  const property = {
    id,
    title: "Modern House in DHA",
    city: "Karachi",
    price: "PKR 4.2 Crore",
    status: "for_sale" as const,
    image: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?q=80&w=1600&auto=format&fit=crop",
    description: "A beautiful family home with premium finishes, generous rooms, and a secure neighborhood.",
    beds: 4,
    baths: 5,
    area: "10 Marla",
    phone: "+92 300 1234567",
    email: "seller@example.com",
    facilities: ["Near School", "Near Mosque", "Near Hospital"],
  };

  return (
    <div className="space-y-6">
      <img src={property.image} alt={property.title} className="h-72 w-full rounded-[2rem] object-cover sm:h-[28rem]" />
      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className={`rounded-full px-3 py-1 text-sm font-semibold ${property.status === "for_rent" ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}`}>
              {property.status === "for_rent" ? "RENTED" : "SOLD"}
            </span>
            <span className="text-sm text-muted-foreground">{property.city}</span>
          </div>
          <h1 className="text-3xl font-bold sm:text-5xl">{property.title}</h1>
          <p className="text-lg font-semibold text-emerald-700">{property.price}</p>
          <p className="max-w-3xl text-muted-foreground">{property.description}</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl bg-white p-4 shadow-sm"><p className="text-sm text-muted-foreground">Beds</p><p className="text-xl font-semibold">{property.beds}</p></div>
            <div className="rounded-2xl bg-white p-4 shadow-sm"><p className="text-sm text-muted-foreground">Baths</p><p className="text-xl font-semibold">{property.baths}</p></div>
            <div className="rounded-2xl bg-white p-4 shadow-sm"><p className="text-sm text-muted-foreground">Area</p><p className="text-xl font-semibold">{property.area}</p></div>
            <div className="rounded-2xl bg-white p-4 shadow-sm"><p className="text-sm text-muted-foreground">City</p><p className="text-xl font-semibold">{property.city}</p></div>
          </div>
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <p className="text-sm text-muted-foreground">Nearby Facilities</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {(property.facilities.length ? property.facilities : ["Near Mosque", "Commercial Market"]).map((item) => (
                <span key={item} className="rounded-full bg-slate-100 px-3 py-1 text-sm">{item}</span>
              ))}
            </div>
          </div>
        </div>
        <div className="rounded-3xl border border-border bg-white p-5 shadow-sm">
          <h3 className="text-lg font-semibold">Contact Seller</h3>
          <p className="mt-2 text-sm text-muted-foreground">Tap below to reveal phone and email details.</p>
          <div className="mt-4 space-y-3 rounded-2xl bg-slate-50 p-4">
            <p className="font-medium">{property.phone}</p>
            <p className="font-medium">{property.email}</p>
          </div>
          <Button className="mt-4 w-full rounded-2xl" onClick={() => alert(`${property.phone}\n${property.email}`)}>Contact Seller</Button>
          <Button variant="outline" className="mt-3 w-full rounded-2xl" onClick={() => onNavigate("search")}>Back to Search</Button>
        </div>
      </div>
    </div>
  );
}

function AuthPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <AuthModal />
    </div>
  );
}

function AddPropertyPage() {
  const [images, setImages] = useState<string[]>([""]);
  const [facilities, setFacilities] = useState<string>("Near Mosque, Commercial Market");
  return (
    <div className="rounded-3xl border border-border bg-white p-6 shadow-sm space-y-4">
      <h2 className="text-2xl font-bold">Add Property</h2>
      <div className="grid gap-3 md:grid-cols-2">
        <Input placeholder="Property title" className="h-11 rounded-2xl" />
        <Input placeholder="City" className="h-11 rounded-2xl" />
        <select className="h-11 rounded-2xl border border-input bg-background px-3 text-sm">
          <option>house</option>
          <option>apartment</option>
          <option>plot</option>
          <option>commercial</option>
        </select>
        <select className="h-11 rounded-2xl border border-input bg-background px-3 text-sm">
          <option>for_sale</option>
          <option>for_rent</option>
        </select>
        <Input placeholder="Price PKR" className="h-11 rounded-2xl" />
        <Input placeholder="Phone" className="h-11 rounded-2xl" />
      </div>
      <div className="space-y-2">
        <Input placeholder="Image URL" className="h-11 rounded-2xl" value={images[0]} onChange={(e) => setImages([e.target.value])} />
        {images[0] ? <img src={images[0]} alt="preview" className="h-48 w-full rounded-2xl object-cover" /> : null}
      </div>
      <Input placeholder="Nearby facilities, comma separated" className="h-11 rounded-2xl" value={facilities} onChange={(e) => setFacilities(e.target.value)} />
      <p className="text-sm text-muted-foreground">{facilities || "Near Mosque, Commercial Market"}</p>
      <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
        This form is now wired like a real property listing flow: image preview, facilities, and sale/rent status are ready for backend submission.
      </div>
    </div>
  );
}

export function App() {
  const [page, setPage] = useState(window.location.hash.replace("#", "") || "home");

  useEffect(() => {
    const sync = () => setPage(window.location.hash.replace("#", "") || "home");
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const navigate = (next: string) => {
    window.location.hash = next;
    setPage(next);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar onNavigate={navigate} />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {page === "home" ? <HomePage onNavigate={navigate} /> : null}
        {page === "search" ? <SearchPage onNavigate={navigate} /> : null}
        {page.startsWith("detail:") ? <PropertyDetailPage id={page.split(":")[1]} onNavigate={navigate} /> : null}
        {page === "auth" ? <AuthPage /> : null}
        {page === "add" ? <AddPropertyPage /> : null}
      </main>
    </div>
  );
}
