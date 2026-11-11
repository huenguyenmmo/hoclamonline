export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          avatar_url: string | null;
          school_name: string | null;
          grade_level: string | null;
          subject: string | null;
          phone_number: string | null;
          role: "member" | "teacher" | "student" | "admin" | "editor";
          is_pro: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          avatar_url?: string | null;
          school_name?: string | null;
          grade_level?: string | null;
          subject?: string | null;
          phone_number?: string | null;
          role?: "member" | "teacher" | "student" | "admin" | "editor";
          is_pro?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          school_name?: string | null;
          grade_level?: string | null;
          subject?: string | null;
          phone_number?: string | null;
          role?: "member" | "teacher" | "student" | "admin" | "editor";
          is_pro?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      instructors: {
        Row: {
          id: string;
          full_name: string;
          title: string | null;
          avatar_url: string | null;
          bio: string | null;
          rating: number;
          student_count: number;
          course_count: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          full_name: string;
          title?: string | null;
          avatar_url?: string | null;
          bio?: string | null;
          rating?: number;
          student_count?: number;
          course_count?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          title?: string | null;
          avatar_url?: string | null;
          bio?: string | null;
          rating?: number;
          student_count?: number;
          course_count?: number;
          created_at?: string;
        };
      };
      courses: {
        Row: {
          id: string;
          title: string;
          slug: string;
          description: string | null;
          full_intro: string | null;
          what_you_will_learn: Json;
          level: "CƠ BẢN" | "ỨNG DỤNG" | "NÂNG CAO" | "CHUYÊN ĐỀ";
          visual_type: "ai-basics" | "chatgpt" | "design" | "video";
          thumbnail_url: string | null;
          intro_video_youtube_id: string | null;
          instructor_id: string | null;
          price: number;
          original_price: number | null;
          discount_percent: number;
          total_duration: string;
          total_lessons: number;
          total_sections: number;
          rating: number;
          rating_count: number;
          student_count: number;
          tags: Json;
          is_published: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          description?: string | null;
          full_intro?: string | null;
          what_you_will_learn?: Json;
          level: "CƠ BẢN" | "ỨNG DỤNG" | "NÂNG CAO" | "CHUYÊN ĐỀ";
          visual_type?: "ai-basics" | "chatgpt" | "design" | "video";
          thumbnail_url?: string | null;
          intro_video_youtube_id?: string | null;
          instructor_id?: string | null;
          price?: number;
          original_price?: number | null;
          discount_percent?: number;
          total_duration?: string;
          total_lessons?: number;
          total_sections?: number;
          rating?: number;
          rating_count?: number;
          student_count?: number;
          tags?: Json;
          is_published?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          slug?: string;
          description?: string | null;
          full_intro?: string | null;
          what_you_will_learn?: Json;
          level?: "CƠ BẢN" | "ỨNG DỤNG" | "NÂNG CAO" | "CHUYÊN ĐỀ";
          visual_type?: "ai-basics" | "chatgpt" | "design" | "video";
          thumbnail_url?: string | null;
          intro_video_youtube_id?: string | null;
          instructor_id?: string | null;
          price?: number;
          original_price?: number | null;
          discount_percent?: number;
          total_duration?: string;
          total_lessons?: number;
          total_sections?: number;
          rating?: number;
          rating_count?: number;
          student_count?: number;
          tags?: Json;
          is_published?: boolean;
          created_at?: string;
        };
      };
      course_sections: {
        Row: {
          id: string;
          course_id: string;
          title: string;
          order_index: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          course_id: string;
          title: string;
          order_index?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          course_id?: string;
          title?: string;
          order_index?: number;
          created_at?: string;
        };
      };
      course_lessons: {
        Row: {
          id: string;
          course_id: string;
          section_id: string | null;
          title: string;
          slug: string;
          youtube_url: string | null;
          youtube_video_id: string;
          duration_seconds: number;
          duration_formatted: string;
          order_index: number;
          is_preview: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          course_id: string;
          section_id?: string | null;
          title: string;
          slug: string;
          youtube_url?: string | null;
          youtube_video_id: string;
          duration_seconds?: number;
          duration_formatted?: string;
          order_index?: number;
          is_preview?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          course_id?: string;
          section_id?: string | null;
          title?: string;
          slug?: string;
          youtube_url?: string | null;
          youtube_video_id?: string;
          duration_seconds?: number;
          duration_formatted?: string;
          order_index?: number;
          is_preview?: boolean;
          created_at?: string;
        };
      };
      resources: {
        Row: {
          id: string;
          title: string;
          slug: string;
          description: string | null;
          subject: string;
          grade_level: string;
          category: string;
          file_format: "DOCX" | "PPTX" | "PDF" | "ZIP";
          file_url: string;
          preview_url: string | null;
          thumbnail_url: string | null;
          thumbnail_type: "worksheet" | "flashcard" | "mindmap" | "presentation";
          price: number;
          is_free: boolean;
          download_count: number;
          view_count: number;
          author_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          description?: string | null;
          subject: string;
          grade_level: string;
          category: string;
          file_format: "DOCX" | "PPTX" | "PDF" | "ZIP";
          file_url: string;
          preview_url?: string | null;
          thumbnail_url?: string | null;
          thumbnail_type?: "worksheet" | "flashcard" | "mindmap" | "presentation";
          price?: number;
          is_free?: boolean;
          download_count?: number;
          view_count?: number;
          author_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          slug?: string;
          description?: string | null;
          subject?: string;
          grade_level?: string;
          category?: string;
          file_format?: "DOCX" | "PPTX" | "PDF" | "ZIP";
          file_url?: string;
          preview_url?: string | null;
          thumbnail_url?: string | null;
          thumbnail_type?: "worksheet" | "flashcard" | "mindmap" | "presentation";
          price?: number;
          is_free?: boolean;
          download_count?: number;
          view_count?: number;
          author_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      ai_tools: {
        Row: {
          id: string;
          title: string;
          slug: string;
          description: string | null;
          category: string;
          icon_name: string | null;
          price: number;
          is_free: boolean;
          badge_text: string | null;
          prompt_template: string | null;
          usage_count: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          description?: string | null;
          category: string;
          icon_name?: string | null;
          price?: number;
          is_free?: boolean;
          badge_text?: string | null;
          prompt_template?: string | null;
          usage_count?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          slug?: string;
          description?: string | null;
          category?: string;
          icon_name?: string | null;
          price?: number;
          is_free?: boolean;
          badge_text?: string | null;
          prompt_template?: string | null;
          usage_count?: number;
          created_at?: string;
        };
      };
      posts: {
        Row: {
          id: string;
          title: string;
          slug: string;
          summary: string | null;
          content: string;
          thumbnail_url: string | null;
          category: string;
          author_id: string | null;
          view_count: number;
          is_published: boolean;
          published_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          summary?: string | null;
          content: string;
          thumbnail_url?: string | null;
          category: string;
          author_id?: string | null;
          view_count?: number;
          is_published?: boolean;
          published_at?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          slug?: string;
          summary?: string | null;
          content?: string;
          thumbnail_url?: string | null;
          category?: string;
          author_id?: string | null;
          view_count?: number;
          is_published?: boolean;
          published_at?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      cart_items: {
        Row: {
          id: string;
          user_id: string;
          product_type: "course" | "resource" | "ai_tool";
          product_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          product_type: "course" | "resource" | "ai_tool";
          product_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          product_type?: "course" | "resource" | "ai_tool";
          product_id?: string;
          created_at?: string;
        };
      };
      orders: {
        Row: {
          id: string;
          order_code: number;
          buyer_email: string;
          buyer_name: string | null;
          buyer_phone: string | null;
          total_amount: number;
          discount_amount: number;
          coupon_code: string | null;
          payment_status: "pending" | "paid" | "cancelled" | "refunded";
          payment_gateway: "payOS" | "bank_transfer" | "momo" | "free";
          qr_code_url: string | null;
          transaction_id: string | null;
          user_id: string | null;
          paid_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_code: number;
          buyer_email: string;
          buyer_name?: string | null;
          buyer_phone?: string | null;
          total_amount: number;
          discount_amount?: number;
          coupon_code?: string | null;
          payment_status?: "pending" | "paid" | "cancelled" | "refunded";
          payment_gateway?: "payOS" | "bank_transfer" | "momo" | "free";
          qr_code_url?: string | null;
          transaction_id?: string | null;
          user_id?: string | null;
          paid_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          order_code?: number;
          buyer_email?: string;
          buyer_name?: string | null;
          buyer_phone?: string | null;
          total_amount?: number;
          discount_amount?: number;
          coupon_code?: string | null;
          payment_status?: "pending" | "paid" | "cancelled" | "refunded";
          payment_gateway?: "payOS" | "bank_transfer" | "momo" | "free";
          qr_code_url?: string | null;
          transaction_id?: string | null;
          user_id?: string | null;
          paid_at?: string | null;
          created_at?: string;
        };
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_type: "course" | "resource" | "ai_tool" | "membership";
          product_id: string;
          product_title: string;
          price: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_type: "course" | "resource" | "ai_tool" | "membership";
          product_id: string;
          product_title: string;
          price: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          product_type?: "course" | "resource" | "ai_tool" | "membership";
          product_id?: string;
          product_title?: string;
          price?: number;
          created_at?: string;
        };
      };
      user_entitlements: {
        Row: {
          id: string;
          user_id: string;
          product_type: "course" | "resource" | "ai_tool" | "membership";
          product_id: string;
          order_id: string | null;
          expires_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          product_type: "course" | "resource" | "ai_tool" | "membership";
          product_id: string;
          order_id?: string | null;
          expires_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          product_type?: "course" | "resource" | "ai_tool" | "membership";
          product_id?: string;
          order_id?: string | null;
          expires_at?: string | null;
          created_at?: string;
        };
      };
      curriculum_nodes: {
        Row: {
          id: string;
          subject_id: string;
          grade_level: string;
          curriculum_edition: string;
          parent_id: string | null;
          node_type: string;
          title: string;
          slug: string;
          description: string | null;
          order_index: number;
          icon_name: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          subject_id: string;
          grade_level: string;
          curriculum_edition?: string;
          parent_id?: string | null;
          node_type?: string;
          title: string;
          slug: string;
          description?: string | null;
          order_index?: number;
          icon_name?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          subject_id?: string;
          grade_level?: string;
          curriculum_edition?: string;
          parent_id?: string | null;
          node_type?: string;
          title?: string;
          slug?: string;
          description?: string | null;
          order_index?: number;
          icon_name?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      knowledge_terms: {
        Row: {
          id: string;
          node_id: string;
          term: string;
          sub_term: string | null;
          definition: string;
          part_of_speech: string | null;
          example_source: string | null;
          example_target: string | null;
          audio_url: string | null;
          image_url: string | null;
          order_index: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          node_id: string;
          term: string;
          sub_term?: string | null;
          definition: string;
          part_of_speech?: string | null;
          example_source?: string | null;
          example_target?: string | null;
          audio_url?: string | null;
          image_url?: string | null;
          order_index?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          node_id?: string;
          term?: string;
          sub_term?: string | null;
          definition?: string;
          part_of_speech?: string | null;
          example_source?: string | null;
          example_target?: string | null;
          audio_url?: string | null;
          image_url?: string | null;
          order_index?: number;
          created_at?: string;
        };
      };
      question_bank: {
        Row: {
          id: string;
          node_id: string;
          question_type: string;
          difficulty: string;
          prompt_text: string;
          prompt_audio_url: string | null;
          prompt_image_url: string | null;
          options: Json;
          correct_answer: Json;
          explanation: string | null;
          order_index: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          node_id: string;
          question_type: string;
          difficulty?: string;
          prompt_text: string;
          prompt_audio_url?: string | null;
          prompt_image_url?: string | null;
          options?: Json;
          correct_answer: Json;
          explanation?: string | null;
          order_index?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          node_id?: string;
          question_type?: string;
          difficulty?: string;
          prompt_text?: string;
          prompt_audio_url?: string | null;
          prompt_image_url?: string | null;
          options?: Json;
          correct_answer?: Json;
          explanation?: string | null;
          order_index?: number;
          created_at?: string;
        };
      };
      learning_activities: {
        Row: {
          id: string;
          node_id: string;
          activity_type: string;
          title: string;
          slug: string;
          duration_minutes: number | null;
          config: Json;
          is_free: boolean;
          order_index: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          node_id: string;
          activity_type: string;
          title: string;
          slug: string;
          duration_minutes?: number | null;
          config?: Json;
          is_free?: boolean;
          order_index?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          node_id?: string;
          activity_type?: string;
          title?: string;
          slug?: string;
          duration_minutes?: number | null;
          config?: Json;
          is_free?: boolean;
          order_index?: number;
          created_at?: string;
        };
      };
    };
  };
}
