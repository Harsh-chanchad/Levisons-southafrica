# Vertical Thumbnail Slider Component

A reusable vertical thumbnail slider component with up/down navigation arrows for product image galleries.

## Features

- **Minimal Internal State**: Uses controlled props for current index, minimizing internal state
- **Smooth Scrolling**: Automatic smooth scrolling with up/down arrow buttons
- **Active Thumbnail Highlighting**: Visual indication of the currently selected image
- **Auto-scroll to Active**: Automatically scrolls active thumbnail into view
- **Responsive**: Adapts to different image counts and container sizes
- **Media Type Support**: Supports images, videos (YouTube), and 3D models

## Props

| Prop            | Type       | Default    | Description                                                 |
| --------------- | ---------- | ---------- | ----------------------------------------------------------- |
| `images`        | `Array`    | `[]`       | Array of image objects with `url`, `type`, `alt` properties |
| `currentIndex`  | `number`   | `0`        | Currently selected image index (controlled)                 |
| `onImageSelect` | `function` | `() => {}` | Callback when thumbnail is clicked `(index) => void`        |
| `globalConfig`  | `object`   | `{}`       | Global configuration object for image rendering             |
| `iconColor`     | `string`   | `""`       | CSS variable for icon color                                 |
| `className`     | `string`   | `""`       | Additional CSS classes                                      |

## Image Object Structure

```javascript
{
  url: string,        // Image URL
  type: string,       // 'image' | 'video' | '3d_model'
  alt: string,       // Alt text for accessibility
  uid?: string       // Optional unique identifier
}
```

## Usage Example

```jsx
import VerticalThumbnailSlider from "../vertical-thumbnail-slider/vertical-thumbnail-slider";

const [currentImageIndex, setCurrentImageIndex] = useState(0);

const images = [
  { url: "image1.jpg", type: "image", alt: "Product image 1" },
  { url: "image2.jpg", type: "image", alt: "Product image 2" },
  // ... more images
];

<VerticalThumbnailSlider
  images={images}
  currentIndex={currentImageIndex}
  onImageSelect={setCurrentImageIndex}
  globalConfig={globalConfig}
/>;
```

## Styling

The component takes approximately **15% width** of its container by default. The parent container should use flexbox layout:

```less
.parentContainer {
  display: flex;
  gap: 2.5rem;

  .imageContainer {
    flex: 1; // Takes remaining 85% width
  }
}
```

## Behavior

- **Scroll Buttons**: Up/down arrows appear automatically when scrolling is possible
- **Thumbnail Click**: Clicking a thumbnail calls `onImageSelect` with the index
- **Auto-scroll**: Active thumbnail automatically scrolls into view when `currentIndex` changes
- **Reset on Images Change**: Scroll position resets when `images` array changes

## Notes

- Component returns `null` if `images` array is empty
- Scroll buttons only appear when there are more than 3 images
- Uses `requestAnimationFrame` for smooth scroll detection
- Supports YouTube video thumbnails automatically
