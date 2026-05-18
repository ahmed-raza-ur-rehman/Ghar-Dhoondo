import { useMemo, useState } from "react";
import { ChevronDown, Heart, LogIn, Search, UserCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type Property = {
  title: string;
  city: string;
  price: string;
  type: string;
  beds?: number;
  baths?: number;
  area?: string;
  image?: string;
};

export function Navbar() {
  const [open, setOpen] = useState(false);
  const loggedIn = true;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div>
          <p className="text-lg font-bold tracking-tight text-emerald-700">GharDhoondo</p>
          <p className="text-xs text-muted-foreground">Pakistan real estate made simple</p>
        </div>
        {!loggedIn ? (
          <div className="flex items-center gap-2">
            <Button variant="outline" className="rounded-full px-4">
              Login
            </Button>
            <Button className="rounded-full px-4">Sign up</Button>
          </div>
        ) : (
          <div className="relative">
            <Button variant="outline" className="rounded-full px-4" onClick={() => setOpen((v) => !v)}>
              <UserCircle2 className="h-4 w-4" />
              Profile
              <ChevronDown className="h-4 w-4" />
            </Button>
            {open ? (
              <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-2xl border border-border bg-white shadow-lg">
                <button className="w-full px-4 py-3 text-left text-sm hover:bg-muted">Dashboard</button>
                <button className="w-full px-4 py-3 text-left text-sm hover:bg-muted">Saved properties</button>
                <button className="w-full px-4 py-3 text-left text-sm hover:bg-muted">Sign out</button>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </header>
  );
}

export function PropertyCard({ property }: { property: Property }) {
  const [fav, setFav] = useState(false);

  return (
    <Card className="overflow-hidden transition hover:-translate-y-0.5 hover:shadow-xl">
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
  const [message, setMessage] = useState("");

  async function submit() {
    setMessage("Sending...");
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode, email, password, name }),
    });
    setMessage(res.ok ? "Done" : "Request failed");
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
        {mode === "signup" ? <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" className="h-11 rounded-2xl" /> : null}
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

export function App() {
  const [results, setResults] = useState<Property[]>([
    { title: "Modern House in DHA", city: "Karachi", price: "PKR 4.2 Crore", type: "house", beds: 4, baths: 5, area: "10 Marla" },
    { title: "Luxury Apartment", city: "Lahore", price: "PKR 1.8 Crore", type: "apartment", beds: 3, baths: 3, area: "1800 sqft" },
  ]);

  const handleSearch = (filters: { city: string; price: string; type: string }) => {
    setResults((prev) => prev.filter((p) => p.city.toLowerCase().includes(filters.city.toLowerCase()) && p.type.includes(filters.type)));
  };

  const grid = useMemo(() => results, [results]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />
      <main className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8">
        <section className="grid gap-6 lg:grid-cols-[1.3fr_0.9fr] lg:items-center">
          <div className="space-y-4">
            <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">Find your next home in Pakistan</h1>
            <p className="max-w-xl text-sm text-muted-foreground sm:text-base">Search listings, save favorites, and connect with agents from a responsive mobile-first interface.</p>
            <SearchFilters onSearch={handleSearch} />
          </div>
          <AuthModal />
        </section>
        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {grid.map((property) => <PropertyCard key={property.title} property={property} />)}
        </section>
      </main>
    </div>
  );
}
