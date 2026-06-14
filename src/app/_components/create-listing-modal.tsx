// "use client";

// import { useState } from "react";
// import { api } from "~/trpc/react";
// import { UploadDropzone } from "~/utils/uploadthing";

// export function CreateListingModal() {
//   const [isOpen, setIsOpen] = useState(false);
//   const [title, setTitle] = useState("");
//   const [description, setDescription] = useState("");
//   const [price, setPrice] = useState("");
//   const [imageUrl, setImageUrl] = useState<string | null>(null); // 🚀 Local state to hold the uploaded cloud URL
//   const [category, setCategory] = useState<
//     "books" | "electronics" | "essentials" | "services" | "other"
//   >("books");

//   const utils = api.useUtils();

//   const createMutation = api.products.createListing.useMutation({
//     onSuccess: async () => {
//       setTitle("");
//       setDescription("");
//       setPrice("");
//       setImageUrl(null); // Reset image state
//       setCategory("books");
//       setIsOpen(false);
//       await utils.products.getLatest.invalidate();
//     },
//   });

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     const parsedPrice = parseFloat(price);

//     if (isNaN(parsedPrice) || parsedPrice <= 0) return;

//     createMutation.mutate({
//       title,
//       description,
//       price: Math.round(parsedPrice * 100),
//       category,
//       imageUrl: imageUrl ?? undefined, // 🚀 Pass the cloud image URL up to the tRPC mutation payload!
//     });
//   };

//   return (
//     <>
//       <button
//         onClick={() => setIsOpen(true)}
//         className="rounded-full bg-[hsl(280,100%,70%)] px-10 py-3 font-semibold text-[#15162c] transition hover:bg-[hsl(280,100%,75%)]"
//       >
//         + Create Listing
//       </button>
//       // src/app/_components/create-listing-modal.tsx
//       {isOpen && (
//         <div className="fixed inset-0 z-50 flex h-screen w-screen items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-md sm:items-center">
//           {/* 🚀 CHANGE: Added my-auto sm:my-8 to give the form clean padding space when scrolling on small viewports */}
//           <div className="animate-in zoom-in-95 relative my-auto w-full max-w-md rounded-2xl border border-white/10 bg-[#15162c] p-6 shadow-2xl duration-200 sm:my-8">
//             <h2 className="mb-4 text-2xl font-bold text-white">New Listing</h2>
//             <form onSubmit={handleSubmit} className="flex flex-col gap-4">
//               <div>
//                 <label
//                   htmlFor="title"
//                   className="mb-1 block text-sm font-medium text-white/80"
//                 >
//                   Title
//                 </label>
//                 <input
//                   id="title"
//                   type="text"
//                   required
//                   value={title}
//                   onChange={(e) => setTitle(e.target.value)}
//                   className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white focus:border-[hsl(280,100%,70%)] focus:outline-none"
//                   placeholder="e.g. Introduction to Algorithms"
//                 />
//               </div>

//               <div>
//                 <label
//                   htmlFor="description"
//                   className="mb-1 block text-sm font-medium text-white/80"
//                 >
//                   Description
//                 </label>
//                 <textarea
//                   id="description"
//                   required
//                   value={description}
//                   onChange={(e) => setDescription(e.target.value)}
//                   className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white focus:border-[hsl(280,100%,70%)] focus:outline-none"
//                   placeholder="Condition, details, etc."
//                   rows={2}
//                 />
//               </div>

//               {/* 📸 Interactive Drag & Drop Cloud Image Area */}
//               <div>
//                 <label className="mb-1 block text-sm font-medium text-white/80">
//                   Product Image
//                 </label>
//                 {imageUrl ? (
//                   <div className="relative flex h-32 w-full items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-white/5">
//                     <img
//                       src={imageUrl}
//                       alt="Uploaded product preview"
//                       className="h-full w-full object-contain"
//                     />
//                     <button
//                       type="button"
//                       onClick={() => setImageUrl(null)}
//                       className="absolute top-2 right-2 rounded-full bg-red-500 p-1 px-2 text-xs font-bold text-white hover:bg-red-600"
//                     >
//                       Remove ✕
//                     </button>
//                   </div>
//                 ) : (
//                   <div className="rounded-lg border border-dashed border-white/20 bg-white/5 p-2">
//                     <UploadDropzone
//                       endpoint="imageUploader"
//                       onClientUploadComplete={(res) => {
//                         const url = res?.[0]?.url;
//                         if (url) setImageUrl(url);
//                       }}
//                       onUploadError={(error: Error) => {
//                         alert(`Upload failed: ${error.message}`);
//                       }}
//                       className="ut-label:text-[hsl(280,100%,70%)] ut-button:bg-[hsl(280,100%,70%)] ut-button:text-[#15162c] ut-allowed-content:text-white/40 border-0 py-4"
//                     />
//                   </div>
//                 )}
//               </div>

//               <div className="grid grid-cols-2 gap-4">
//                 <div>
//                   <label
//                     htmlFor="price"
//                     className="mb-1 block text-sm font-medium text-white/80"
//                   >
//                     Price (₹)
//                   </label>
//                   <input
//                     id="price"
//                     type="number"
//                     required
//                     min="0.01"
//                     step="0.01"
//                     value={price}
//                     onChange={(e) => setPrice(e.target.value)}
//                     className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white focus:border-[hsl(280,100%,70%)] focus:outline-none"
//                     placeholder="0.00"
//                   />
//                 </div>

//                 <div>
//                   <label
//                     htmlFor="category"
//                     className="mb-1 block text-sm font-medium text-white/80"
//                   >
//                     Category
//                   </label>
//                   <select
//                     id="category"
//                     required
//                     value={category}
//                     onChange={(e) => setCategory(e.target.value as any)}
//                     className="w-full rounded-lg border border-white/10 bg-[#15162c] px-4 py-2 text-white focus:border-[hsl(280,100%,70%)] focus:outline-none [&>option]:bg-[#15162c]"
//                   >
//                     <option value="books">Books</option>
//                     <option value="electronics">Electronics</option>
//                     <option value="essentials">Essentials</option>
//                     <option value="services">Services</option>
//                     <option value="other">Other</option>
//                   </select>
//                 </div>
//               </div>

//               <div className="mt-2 flex justify-end gap-3">
//                 <button
//                   type="button"
//                   onClick={() => setIsOpen(false)}
//                   className="rounded-lg px-4 py-2 text-white/70 transition hover:bg-white/5 hover:text-white"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="submit"
//                   disabled={createMutation.isPending}
//                   className="rounded-lg bg-[hsl(280,100%,70%)] px-6 py-2 font-semibold text-[#15162c] transition hover:bg-[hsl(280,100%,75%)] disabled:opacity-50"
//                 >
//                   {createMutation.isPending ? "Creating..." : "Create Listing"}
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}
//     </>
//   );
// }

"use client";

import { useState } from "react";
import { api } from "~/trpc/react";
import { UploadButton } from "~/utils/uploadthing"; // 🚀 Switch to the ultra-compact UploadButton helper

export function CreateListingModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [category, setCategory] = useState<
    "books" | "electronics" | "essentials" | "services" | "other"
  >("books");

  const utils = api.useUtils();

  const createMutation = api.products.createListing.useMutation({
    onSuccess: async () => {
      setTitle("");
      setDescription("");
      setPrice("");
      setImageUrl(null);
      setCategory("books");
      setIsOpen(false);
      await utils.products.getLatest.invalidate();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const parsedPrice = parseFloat(price || "0");

    createMutation.mutate({
      title: title || "Untitled Item",
      description: description || "No description provided.",
      price: Math.round(parsedPrice * 100),
      category,
      imageUrl: imageUrl ?? undefined,
    });
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="rounded-full bg-[hsl(280,100%,70%)] px-10 py-3 font-semibold text-[#15162c] transition hover:bg-[hsl(280,100%,75%)]"
      >
        + Create Listing
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex h-screen w-screen items-center justify-center bg-black/70 p-4 backdrop-blur-md">
          <div className="animate-in zoom-in-95 flex w-full max-w-sm flex-col gap-4 rounded-2xl border border-white/10 bg-[#15162c] p-6 shadow-2xl duration-200">
            <h2 className="text-xl font-bold text-white">New Campus Listing</h2>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
              {/* 1. Title Input */}
              <div>
                <label
                  htmlFor="title"
                  className="mb-1 block text-xs font-medium text-white/80"
                >
                  Title
                </label>
                <input
                  id="title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-[hsl(280,100%,70%)] focus:outline-none"
                  placeholder="e.g. Scientific Calculator FX-991ES"
                />
              </div>

              {/* 2. Description Input */}
              <div>
                <label
                  htmlFor="description"
                  className="mb-1 block text-xs font-medium text-white/80"
                >
                  Description
                </label>
                <textarea
                  id="description"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-[hsl(280,100%,70%)] focus:outline-none"
                  placeholder="Condition, semester details, etc."
                  rows={2}
                />
              </div>

              {/* 3. Image Upload Button Row */}
              <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-semibold text-white">
                    Product Photo
                  </span>
                  <span className="text-[10px] text-white/40">
                    Images up to 4MB
                  </span>
                </div>

                {imageUrl ? (
                  <div className="flex items-center gap-2">
                    <img
                      src={imageUrl}
                      alt="Preview"
                      className="h-8 w-8 rounded border border-white/20 object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setImageUrl(null)}
                      className="rounded bg-red-500/20 px-2 py-1 text-[10px] text-red-400 transition hover:bg-red-500 hover:text-white"
                    >
                      Reset ✕
                    </button>
                  </div>
                ) : (
                  <UploadButton
                    endpoint="imageUploader"
                    onClientUploadComplete={(res) => {
                      const url = res?.[0]?.url;
                      if (url) setImageUrl(url);
                    }}
                    onUploadError={(error: Error) => {
                      alert(`Upload error: ${error.message}`);
                    }}
                    className="ut-button:bg-[hsl(280,100%,70%)] ut-button:text-[#15162c] ut-button:text-xs ut-button:font-bold ut-button:px-4 ut-button:py-1.5 ut-button:rounded-lg ut-button:h-auto ut-allowed-content:hidden"
                  />
                )}
              </div>

              {/* 4. Price & Category Grid Row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="price"
                    className="mb-1 block text-xs font-medium text-white/80"
                  >
                    Price (₹)
                  </label>
                  <input
                    id="price"
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-[hsl(280,100%,70%)] focus:outline-none"
                    placeholder="0.00"
                  />
                </div>

                <div>
                  <label
                    htmlFor="category"
                    className="mb-1 block text-xs font-medium text-white/80"
                  >
                    Category
                  </label>
                  <select
                    id="category"
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full rounded-lg border border-white/10 bg-[#15162c] px-3 py-2 text-sm text-white focus:border-[hsl(280,100%,70%)] focus:outline-none [&>option]:bg-[#15162c]"
                  >
                    <option value="books">Books</option>
                    <option value="electronics">Electronics</option>
                    <option value="essentials">Essentials</option>
                    <option value="services">Services</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              {/* 5. Modal Navigation Buttons */}
              <div className="mt-2 flex justify-end gap-2 border-t border-white/5 pt-3">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-lg px-4 py-2 text-xs text-white/60 transition hover:bg-white/5 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="rounded-lg bg-[hsl(280,100%,70%)] px-5 py-2 text-xs font-bold text-[#15162c] transition hover:bg-[hsl(280,100%,75%)] disabled:opacity-50"
                >
                  {createMutation.isPending
                    ? "Publishing..."
                    : "Publish Listing 🚀"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}