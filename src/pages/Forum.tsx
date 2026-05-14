import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, MessageSquare, User, Calendar } from "lucide-react";
import { format } from "date-fns";

interface Review {
  id: string;
  customer_name: string;
  rating: number;
  comment: string;
  created_at: string;
  product_id: string;
}

interface Product {
  id: string;
  name: string;
  category: string;
  image: string;
}

const Forum = () => {
  const { data: reviews, isLoading, error } = useQuery({
    queryKey: ['forum-reviews'],
    queryFn: async () => {
      const { data: reviewsData, error: reviewsError } = await supabase
        .from('reviews')
        .select(`
          *,
          products:product_id (
            id,
            name,
            category,
            image
          )
        `)
        .order('created_at', { ascending: false });

      if (reviewsError) throw reviewsError;
      return reviewsData;
    }
  });

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < rating 
            ? "fill-yellow-400 text-yellow-400" 
            : "text-gray-300"
        }`}
      />
    ));
  };

  const getCategoryBadgeColor = (category: string) => {
    const colors: Record<string, string> = {
      electronics: "bg-blue-100 text-blue-800",
      kitchen: "bg-green-100 text-green-800",
      clothing: "bg-purple-100 text-purple-800",
      cosmetics: "bg-pink-100 text-pink-800",
      appliances: "bg-orange-100 text-orange-800",
      groceries: "bg-yellow-100 text-yellow-800",
    };
    return colors[category] || "bg-gray-100 text-gray-800";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Loading reviews...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-red-500">Error loading reviews</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Community Reviews
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Discover what our community thinks about products. Read authentic reviews 
            from verified customers to help make your purchasing decisions.
          </p>
        </div>

        <div className="max-w-4xl mx-auto space-y-6">
          {reviews && reviews.length > 0 ? (
            reviews.map((review: any) => (
              <Card key={review.id} className="shadow-sm hover:shadow-md transition-shadow">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted">
                        {review.products?.image && (
                          <img 
                            src={review.products.image} 
                            alt={review.products?.name}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <div>
                        <CardTitle className="text-lg">{review.products?.name}</CardTitle>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge 
                            variant="secondary" 
                            className={getCategoryBadgeColor(review.products?.category)}
                          >
                            {review.products?.category}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {renderStars(review.rating)}
                      <span className="ml-2 font-semibold">{review.rating}/5</span>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div className="mb-4">
                    <p className="text-foreground leading-relaxed">{review.comment}</p>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm text-muted-foreground pt-4 border-t">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        <User className="w-4 h-4" />
                        <span className="font-medium">{review.customer_name}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>{format(new Date(review.created_at), 'MMM dd, yyyy')}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <MessageSquare className="w-4 h-4" />
                      <span>Review</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-12">
              <MessageSquare className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">No Reviews Yet</h3>
              <p className="text-muted-foreground">
                Be the first to leave a review and help others make informed decisions!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Forum;