import { useTests } from "@/hooks/use-tests";
import { TestCard } from "@/components/TestCard";
import { Loader2, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export default function TestSelection() {
  const { data: tests, isLoading } = useTests();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredTests = tests?.filter(test => 
    test.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    test.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container max-w-7xl mx-auto px-4 py-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-display font-bold mb-4">Select a Test</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Choose a standardized fitness test below. Our AI will guide you through the setup and automatically track your performance.
        </p>
      </div>

      {/* Search Filter */}
      <div className="max-w-md mx-auto mb-12 relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
        <Input 
          placeholder="Search tests (e.g., Squat, Jump)..." 
          className="pl-10 h-12 rounded-xl"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTests?.map((test) => (
            <TestCard key={test.id} test={test} />
          ))}
          
          {filteredTests?.length === 0 && (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              No tests found matching "{searchTerm}"
            </div>
          )}
        </div>
      )}
    </div>
  );
}
