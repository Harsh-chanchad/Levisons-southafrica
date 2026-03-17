import loadable from '@loadable/component';
import React from "react";

const AboutUsSectionChunk = loadable(() => import(/* webpackChunkName:"AboutUsSectionChunk" */ './about-us.jsx'));

const ApplicationBannerSectionChunk = loadable(() => import(/* webpackChunkName:"ApplicationBannerSectionChunk" */ './application-banner.jsx'));

const BlogSectionChunk = loadable(() => import(/* webpackChunkName:"BlogSectionChunk" */ './blog.jsx'));

const BrandAssurancesSectionChunk = loadable(() => import(/* webpackChunkName:"BrandAssurancesSectionChunk" */ './brand-assurances.jsx'));

const BrandListingSectionChunk = loadable(() => import(/* webpackChunkName:"BrandListingSectionChunk" */ './brand-listing.jsx'));

const BrandsLandingSectionChunk = loadable(() => import(/* webpackChunkName:"BrandsLandingSectionChunk" */ './brands-landing.jsx'));

const BrandsMarqueeSectionChunk = loadable(() => import(/* webpackChunkName:"BrandsMarqueeSectionChunk" */ './brandsMarquee.jsx'));

const CartLandingSectionChunk = loadable(() => import(/* webpackChunkName:"CartLandingSectionChunk" */ './cart-landing.jsx'));

const CategoriesListingSectionChunk = loadable(() => import(/* webpackChunkName:"CategoriesListingSectionChunk" */ './categories-listing.jsx'));

const CategoriesSectionChunk = loadable(() => import(/* webpackChunkName:"CategoriesSectionChunk" */ './categories.jsx'));

const CollectionListingSectionChunk = loadable(() => import(/* webpackChunkName:"CollectionListingSectionChunk" */ './collection-listing.jsx'));

const CollectionSlideshowSectionChunk = loadable(() => import(/* webpackChunkName:"CollectionSlideshowSectionChunk" */ './collection-slideshow.jsx'));

const CollectionsListingSectionChunk = loadable(() => import(/* webpackChunkName:"CollectionsListingSectionChunk" */ './collections-listing.jsx'));

const CollectionsSectionChunk = loadable(() => import(/* webpackChunkName:"CollectionsSectionChunk" */ './collections.jsx'));

const ContactUsSectionChunk = loadable(() => import(/* webpackChunkName:"ContactUsSectionChunk" */ './contact-us.jsx'));

const FaqsSectionChunk = loadable(() => import(/* webpackChunkName:"FaqsSectionChunk" */ './faqs.jsx'));

const FashionCollectionSectionChunk = loadable(() => import(/* webpackChunkName:"FashionCollectionSectionChunk" */ './fashion-collection.jsx'));

const FeatureBlogSectionChunk = loadable(() => import(/* webpackChunkName:"FeatureBlogSectionChunk" */ './feature-blog.jsx'));

const FeaturedCollectionSectionChunk = loadable(() => import(/* webpackChunkName:"FeaturedCollectionSectionChunk" */ './featured-collection.jsx'));

const HeroImageSliderSectionChunk = loadable(() => import(/* webpackChunkName:"HeroImageSliderSectionChunk" */ './hero-image-slider.jsx'));

const HeroImageSectionChunk = loadable(() => import(/* webpackChunkName:"HeroImageSectionChunk" */ './hero-image.jsx'));

const HeroVideoSectionChunk = loadable(() => import(/* webpackChunkName:"HeroVideoSectionChunk" */ './hero-video.jsx'));

const HomeHubSliderSectionChunk = loadable(() => import(/* webpackChunkName:"HomeHubSliderSectionChunk" */ './home-hub-slider.jsx'));

const ImageGallerySectionChunk = loadable(() => import(/* webpackChunkName:"ImageGallerySectionChunk" */ './image-gallery.jsx'));

const ImageSlideshowSectionChunk = loadable(() => import(/* webpackChunkName:"ImageSlideshowSectionChunk" */ './image-slideshow.jsx'));

const LifestyleBannerSectionChunk = loadable(() => import(/* webpackChunkName:"LifestyleBannerSectionChunk" */ './lifestyleBanner.jsx'));

const LinkSectionChunk = loadable(() => import(/* webpackChunkName:"LinkSectionChunk" */ './link.jsx'));

const LocateUsSectionChunk = loadable(() => import(/* webpackChunkName:"LocateUsSectionChunk" */ './locate-us.jsx'));

const LoginSectionChunk = loadable(() => import(/* webpackChunkName:"LoginSectionChunk" */ './login.jsx'));

const MediaWithTextSectionChunk = loadable(() => import(/* webpackChunkName:"MediaWithTextSectionChunk" */ './media-with-text.jsx'));

const MultiCollectionProductListSectionChunk = loadable(() => import(/* webpackChunkName:"MultiCollectionProductListSectionChunk" */ './multi-collection-product-list.jsx'));

const OrderDetailsSectionChunk = loadable(() => import(/* webpackChunkName:"OrderDetailsSectionChunk" */ './order-details.jsx'));

const PrivacyPolicySectionChunk = loadable(() => import(/* webpackChunkName:"PrivacyPolicySectionChunk" */ './privacy-policy.jsx'));

const ProductDescriptionSectionChunk = loadable(() => import(/* webpackChunkName:"ProductDescriptionSectionChunk" */ './product-description.jsx'));

const ProductListingSectionChunk = loadable(() => import(/* webpackChunkName:"ProductListingSectionChunk" */ './product-listing.jsx'));

const ProductRecommendationSectionChunk = loadable(() => import(/* webpackChunkName:"ProductRecommendationSectionChunk" */ './product-recommendation.jsx'));

const RawHtmlSectionChunk = loadable(() => import(/* webpackChunkName:"RawHtmlSectionChunk" */ './raw-html.jsx'));

const RegisterSectionChunk = loadable(() => import(/* webpackChunkName:"RegisterSectionChunk" */ './register.jsx'));

const ReturnRefundPolicySectionChunk = loadable(() => import(/* webpackChunkName:"ReturnRefundPolicySectionChunk" */ './return-refund-policy.jsx'));

const ReviewsRatingsSectionChunk = loadable(() => import(/* webpackChunkName:"ReviewsRatingsSectionChunk" */ './reviews-ratings.jsx'));

const ShippingPolicySectionChunk = loadable(() => import(/* webpackChunkName:"ShippingPolicySectionChunk" */ './shipping-policy.jsx'));

const TermsSectionChunk = loadable(() => import(/* webpackChunkName:"TermsSectionChunk" */ './terms.jsx'));

const TestimonialsSectionChunk = loadable(() => import(/* webpackChunkName:"TestimonialsSectionChunk" */ './testimonials.jsx'));

const TrustMarkerSectionChunk = loadable(() => import(/* webpackChunkName:"TrustMarkerSectionChunk" */ './trust-marker.jsx'));


const getbundle = (type) => {
        switch(type) {
            case 'about-us':
            return (props) => <AboutUsSectionChunk {...props}/>;
        case 'application-banner':
            return (props) => <ApplicationBannerSectionChunk {...props}/>;
        case 'blog':
            return (props) => <BlogSectionChunk {...props}/>;
        case 'brand-assurances':
            return (props) => <BrandAssurancesSectionChunk {...props}/>;
        case 'brand-listing':
            return (props) => <BrandListingSectionChunk {...props}/>;
        case 'brands-landing':
            return (props) => <BrandsLandingSectionChunk {...props}/>;
        case 'brandsMarquee':
            return (props) => <BrandsMarqueeSectionChunk {...props}/>;
        case 'cart-landing':
            return (props) => <CartLandingSectionChunk {...props}/>;
        case 'categories-listing':
            return (props) => <CategoriesListingSectionChunk {...props}/>;
        case 'categories':
            return (props) => <CategoriesSectionChunk {...props}/>;
        case 'collection-listing':
            return (props) => <CollectionListingSectionChunk {...props}/>;
        case 'collection-slideshow':
            return (props) => <CollectionSlideshowSectionChunk {...props}/>;
        case 'collections-listing':
            return (props) => <CollectionsListingSectionChunk {...props}/>;
        case 'collections':
            return (props) => <CollectionsSectionChunk {...props}/>;
        case 'contact-us':
            return (props) => <ContactUsSectionChunk {...props}/>;
        case 'faqs':
            return (props) => <FaqsSectionChunk {...props}/>;
        case 'fashion-collection':
            return (props) => <FashionCollectionSectionChunk {...props}/>;
        case 'feature-blog':
            return (props) => <FeatureBlogSectionChunk {...props}/>;
        case 'featured-collection':
            return (props) => <FeaturedCollectionSectionChunk {...props}/>;
        case 'hero-image-slider':
            return (props) => <HeroImageSliderSectionChunk {...props}/>;
        case 'hero-image':
            return (props) => <HeroImageSectionChunk {...props}/>;
        case 'hero-video':
            return (props) => <HeroVideoSectionChunk {...props}/>;
        case 'home-hub-slider':
            return (props) => <HomeHubSliderSectionChunk {...props}/>;
        case 'image-gallery':
            return (props) => <ImageGallerySectionChunk {...props}/>;
        case 'image-slideshow':
            return (props) => <ImageSlideshowSectionChunk {...props}/>;
        case 'lifestyleBanner':
            return (props) => <LifestyleBannerSectionChunk {...props}/>;
        case 'link':
            return (props) => <LinkSectionChunk {...props}/>;
        case 'locate-us':
            return (props) => <LocateUsSectionChunk {...props}/>;
        case 'login':
            return (props) => <LoginSectionChunk {...props}/>;
        case 'media-with-text':
            return (props) => <MediaWithTextSectionChunk {...props}/>;
        case 'multi-collection-product-list':
            return (props) => <MultiCollectionProductListSectionChunk {...props}/>;
        case 'order-details':
            return (props) => <OrderDetailsSectionChunk {...props}/>;
        case 'privacy-policy':
            return (props) => <PrivacyPolicySectionChunk {...props}/>;
        case 'product-description':
            return (props) => <ProductDescriptionSectionChunk {...props}/>;
        case 'product-listing':
            return (props) => <ProductListingSectionChunk {...props}/>;
        case 'product-recommendation':
            return (props) => <ProductRecommendationSectionChunk {...props}/>;
        case 'raw-html':
            return (props) => <RawHtmlSectionChunk {...props}/>;
        case 'register':
            return (props) => <RegisterSectionChunk {...props}/>;
        case 'return-refund-policy':
            return (props) => <ReturnRefundPolicySectionChunk {...props}/>;
        case 'reviews-ratings':
            return (props) => <ReviewsRatingsSectionChunk {...props}/>;
        case 'shipping-policy':
            return (props) => <ShippingPolicySectionChunk {...props}/>;
        case 'terms':
            return (props) => <TermsSectionChunk {...props}/>;
        case 'testimonials':
            return (props) => <TestimonialsSectionChunk {...props}/>;
        case 'trust-marker':
            return (props) => <TrustMarkerSectionChunk {...props}/>;
            default:
                return null;
        }
    };


export default {
            'about-us': { ...AboutUsSectionChunk, Component: getbundle('about-us') },
        'application-banner': { ...ApplicationBannerSectionChunk, Component: getbundle('application-banner') },
        'blog': { ...BlogSectionChunk, Component: getbundle('blog') },
        'brand-assurances': { ...BrandAssurancesSectionChunk, Component: getbundle('brand-assurances') },
        'brand-listing': { ...BrandListingSectionChunk, Component: getbundle('brand-listing') },
        'brands-landing': { ...BrandsLandingSectionChunk, Component: getbundle('brands-landing') },
        'brandsMarquee': { ...BrandsMarqueeSectionChunk, Component: getbundle('brandsMarquee') },
        'cart-landing': { ...CartLandingSectionChunk, Component: getbundle('cart-landing') },
        'categories-listing': { ...CategoriesListingSectionChunk, Component: getbundle('categories-listing') },
        'categories': { ...CategoriesSectionChunk, Component: getbundle('categories') },
        'collection-listing': { ...CollectionListingSectionChunk, Component: getbundle('collection-listing') },
        'collection-slideshow': { ...CollectionSlideshowSectionChunk, Component: getbundle('collection-slideshow') },
        'collections-listing': { ...CollectionsListingSectionChunk, Component: getbundle('collections-listing') },
        'collections': { ...CollectionsSectionChunk, Component: getbundle('collections') },
        'contact-us': { ...ContactUsSectionChunk, Component: getbundle('contact-us') },
        'faqs': { ...FaqsSectionChunk, Component: getbundle('faqs') },
        'fashion-collection': { ...FashionCollectionSectionChunk, Component: getbundle('fashion-collection') },
        'feature-blog': { ...FeatureBlogSectionChunk, Component: getbundle('feature-blog') },
        'featured-collection': { ...FeaturedCollectionSectionChunk, Component: getbundle('featured-collection') },
        'hero-image-slider': { ...HeroImageSliderSectionChunk, Component: getbundle('hero-image-slider') },
        'hero-image': { ...HeroImageSectionChunk, Component: getbundle('hero-image') },
        'hero-video': { ...HeroVideoSectionChunk, Component: getbundle('hero-video') },
        'home-hub-slider': { ...HomeHubSliderSectionChunk, Component: getbundle('home-hub-slider') },
        'image-gallery': { ...ImageGallerySectionChunk, Component: getbundle('image-gallery') },
        'image-slideshow': { ...ImageSlideshowSectionChunk, Component: getbundle('image-slideshow') },
        'lifestyleBanner': { ...LifestyleBannerSectionChunk, Component: getbundle('lifestyleBanner') },
        'link': { ...LinkSectionChunk, Component: getbundle('link') },
        'locate-us': { ...LocateUsSectionChunk, Component: getbundle('locate-us') },
        'login': { ...LoginSectionChunk, Component: getbundle('login') },
        'media-with-text': { ...MediaWithTextSectionChunk, Component: getbundle('media-with-text') },
        'multi-collection-product-list': { ...MultiCollectionProductListSectionChunk, Component: getbundle('multi-collection-product-list') },
        'order-details': { ...OrderDetailsSectionChunk, Component: getbundle('order-details') },
        'privacy-policy': { ...PrivacyPolicySectionChunk, Component: getbundle('privacy-policy') },
        'product-description': { ...ProductDescriptionSectionChunk, Component: getbundle('product-description') },
        'product-listing': { ...ProductListingSectionChunk, Component: getbundle('product-listing') },
        'product-recommendation': { ...ProductRecommendationSectionChunk, Component: getbundle('product-recommendation') },
        'raw-html': { ...RawHtmlSectionChunk, Component: getbundle('raw-html') },
        'register': { ...RegisterSectionChunk, Component: getbundle('register') },
        'return-refund-policy': { ...ReturnRefundPolicySectionChunk, Component: getbundle('return-refund-policy') },
        'reviews-ratings': { ...ReviewsRatingsSectionChunk, Component: getbundle('reviews-ratings') },
        'shipping-policy': { ...ShippingPolicySectionChunk, Component: getbundle('shipping-policy') },
        'terms': { ...TermsSectionChunk, Component: getbundle('terms') },
        'testimonials': { ...TestimonialsSectionChunk, Component: getbundle('testimonials') },
        'trust-marker': { ...TrustMarkerSectionChunk, Component: getbundle('trust-marker') },
        };