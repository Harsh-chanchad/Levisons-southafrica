import React, { useState, useEffect, useMemo } from "react";
import useAddress from "../address/useAddress";
import Loader from "../../components/loader/loader";
import { useSnackbar, useAddressFormSchema } from "../../helper/hooks";
import styles from "./profile-address-page.less";
import ProfileAddressForm from "../../components/address-form/v2/profile-address-form";
import useInternational from "../../components/header/useInternational";
import { useGlobalTranslation, useGlobalStore } from "fdk-core/utils";
import AddressDetailsItem from "../../components/profile/address-details-item/address-details-item";
import Modal from "../../components/core/modal/modal";

const ProfileAddressPage = ({ fpi }) => {
  const { t } = useGlobalTranslation("translation");
  const tt = (key, fallback) => {
    const v = t(key);
    return v && v !== key ? v : fallback;
  };
  const allAddresses = useGlobalStore(fpi.getters.ADDRESS)?.address || [];
  const {
    isInternational,
    countries,
    currentCountry,
    countryDetails,
    fetchCountrieDetails,
    setI18nDetails,
  } = useInternational({
    fpi,
  });

  const {
    fetchAddresses,
    addAddress,
    updateAddress,
    removeAddress,
  } = useAddress(fpi, "cart");

  const { showSnackbar } = useSnackbar();
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isCreateMode, setIsCreateMode] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [addressLoader, setAddressLoader] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [countrySearchText, setCountrySearchText] = useState("");
  const [selectedCountry, setSelectedCountry] = useState(currentCountry);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [addressToDelete, setAddressToDelete] = useState(null);
  const userDetails = useGlobalStore(fpi.getters.USER_DATA);

  const memoizedSelectedAdd = useMemo(() => {
    if (!selectedAddress) return null;

    return {
      ...selectedAddress,
      phone: {
        mobile: selectedAddress?.phone,
        countryCode:
          (
            selectedAddress?.country_phone_code || selectedAddress?.country_code
          )?.replace("+", "") || "27",
        isValidNumber: true,
      },
    };
  }, [selectedAddress]);

  useEffect(() => {
    if (currentCountry) {
      setSelectedCountry(currentCountry);
    }
  }, [currentCountry]);

  const { formSchema, defaultAddressItem } = useAddressFormSchema({
    fpi,
    countryCode:
      selectedAddress?.country_phone_code ?? countryDetails?.phone_code,
    countryIso: selectedAddress?.country_iso_code ?? countryDetails?.iso2,
    addressTemplate: countryDetails?.fields?.address_template?.checkout_form,
    addressFields: countryDetails?.fields?.address,
    addressItem: selectedAddress,
  });

  useEffect(() => {
    setIsLoading(true);
    fetchAddresses().finally(() => setIsLoading(false));
  }, []);

  const closeAddressModal = () => {
    setIsAddressModalOpen(false);
    setSelectedAddress(null);
    setIsEditMode(false);
    setIsCreateMode(false);
  };

  const onCreateClick = () => {
    setSelectedAddress(null);
    setIsCreateMode(true);
    setIsEditMode(false);
    setIsAddressModalOpen(true);
  };

  const onEditClick = (addressId) => {
    const addressItem = allAddresses?.find(
      (address) => address?.id === addressId,
    );
    if (addressItem) {
      setSelectedAddress(addressItem);
      setI18nDetails({
        iso: addressItem.country_iso_code,
        phoneCode: addressItem.country_phone_code || addressItem.country_code,
        name: addressItem.country,
      });
      setIsCreateMode(false);
      setIsEditMode(true);
      setIsAddressModalOpen(true);
    }
  };

  const onCancelClick = () => {
    closeAddressModal();
  };

  const addAddressHandler = (obj) => {
    if (
      obj?.geo_location?.latitude === "" &&
      obj?.geo_location?.longitude === ""
    ) {
      delete obj.geo_location;
    }
    for (const key in obj) {
      if (obj[key] === undefined) {
        delete obj[key];
      }
    }

    if (obj.firstName || obj.lastName) {
      obj.name = `${obj.firstName || ""} ${obj.lastName || ""}`.trim();
      delete obj.firstName;
      delete obj.lastName;
    }

    obj.country_phone_code = `+${obj.phone.countryCode}`;
    obj.phone = obj.phone.mobile;
    setAddressLoader(true);
    addAddress(obj).then(async (res) => {
      if (res?.data?.addAddress?.success) {
        showSnackbar(
          tt("resource.common.address.address_addition_success", "Address added successfully"),
          "success",
        );
        await fetchAddresses().then(() => {
          closeAddressModal();
          setAddressLoader(false);
        });
      } else {
        showSnackbar(
          res?.errors?.[0]?.message ??
            tt("resource.common.address.new_address_creation_failure", "Failed to create new address"),
          "error",
        );
        setAddressLoader(false);
      }
    });
  };

  const updateAddressHandler = (obj) => {
    if (obj.firstName || obj.lastName) {
      obj.name = `${obj.firstName || ""} ${obj.lastName || ""}`.trim();
      delete obj.firstName;
      delete obj.lastName;
    }

    if (obj.phone) {
      obj.country_phone_code = `+${obj.phone.countryCode}`;
      obj.phone = obj.phone.mobile;
    }
    setAddressLoader(true);
    updateAddress(obj, memoizedSelectedAdd?.id).then(async (res) => {
      if (res?.data?.updateAddress?.success) {
        showSnackbar(
          tt("resource.common.address.address_update_success", "Address updated successfully"),
          "success",
        );
        await fetchAddresses().then(() => {
          closeAddressModal();
          setAddressLoader(false);
        });
      } else {
        showSnackbar(
          res?.errors?.[0]?.message ??
            tt("resource.common.address.address_update_failure", "Failed to update an address"),
          "error",
        );
        setAddressLoader(false);
      }
    });
  };

  const handleRemoveClick = (id) => {
    setAddressToDelete(id);
    setShowDeleteConfirm(true);
  };

  const confirmRemoveAddress = () => {
    if (!addressToDelete) return;
    setAddressLoader(true);
    setShowDeleteConfirm(false);
    removeAddress(addressToDelete).then(async (res) => {
      if (res?.data?.removeAddress?.is_deleted) {
        showSnackbar(
          tt("resource.common.address.address_deletion_success", "Address deleted successfully"),
          "success",
        );
        await fetchAddresses().then(() => {
          setAddressLoader(false);
          setAddressToDelete(null);
        });
      } else {
        showSnackbar(
          tt("resource.common.address.address_deletion_failure", "Failed to delete an address"),
          "error",
        );
        setAddressLoader(false);
        setAddressToDelete(null);
      }
    });
  };

  const cancelRemoveAddress = () => {
    setShowDeleteConfirm(false);
    setAddressToDelete(null);
  };

  const makePrimaryHandler = (id) => {
    const addressItem = allAddresses?.find((address) => address?.id === id);
    if (!addressItem) return;

    setAddressLoader(true);
    const updateData = { ...addressItem };
    updateData.is_default_address = true;
    delete updateData.custom_json;
    delete updateData.otherAddressType;
    delete updateData.__typename;
    Object.keys(updateData).forEach((key) => {
      if (updateData[key] === null) {
        delete updateData[key];
      }
    });

    updateAddress(updateData, id).then(async (res) => {
      if (res?.data?.updateAddress?.success) {
        showSnackbar(
          tt("resource.common.address.address_update_success", "Address updated successfully"),
          "success",
        );
        await fetchAddresses().then(() => {
          setAddressLoader(false);
        });
      } else {
        showSnackbar(
          res?.errors?.[0]?.message ??
            tt("resource.common.address.address_update_failure", "Failed to update an address"),
          "error",
        );
        setAddressLoader(false);
      }
    });
  };

  if (isLoading) {
    return (
      <div className={styles.loader}>
        <Loader
          containerClassName={styles.loaderContainer}
          loaderClassName={styles.customLoader}
        />
      </div>
    );
  }

  const handleCountryChange = async (e) => {
    const selectedCountryObj = countries.find(
      (country) => country.display_name === e,
    );
    setSelectedCountry(selectedCountryObj);
    try {
      const response = await fetchCountrieDetails({
        countryIsoCode: selectedCountryObj?.meta?.country_code,
      });
      if (response?.data?.country) {
        const countryInfo = response.data.country;
        setI18nDetails({
          iso: countryInfo.iso2,
          phoneCode: countryInfo.phone_code,
          name: countryInfo.display_name,
          currency: countryInfo.currency.code,
        });
      }
    } catch (error) {}
  };

  const handleCountrySearch = (event) => {
    setCountrySearchText(event);
  };

  function convertDropDownField(inputField) {
    return {
      key: inputField.display_name,
      display: inputField.display_name,
    };
  }

  const getFilteredCountries = (selectedCountryParam) => {
    if (!countrySearchText) {
      return countries?.map((country) => convertDropDownField(country)) || [];
    }
    return countries?.filter(
      (country) =>
        country?.display_name
          ?.toLowerCase()
          ?.indexOf(countrySearchText?.toLowerCase()) !== -1 &&
        country?.id !== selectedCountryParam?.id,
    );
  };

  return (
    <div className={styles.main}>
      <div>
        <div className={styles.orderHeader}>
          <div className={`${styles.title} ${styles.boldmd}`}>
            {tt("resource.common.address.address_book", "Address Book")}
          </div>
        </div>
        {allAddresses && allAddresses.length > 0 && (
          <div className={styles.addAddressButtonContainer}>
            <button
              type="button"
              className={styles.addAddressButton}
              onClick={onCreateClick}
            >
              {tt("resource.common.address.add_new_address_caps", "ADD NEW ADDRESS")}
            </button>
          </div>
        )}
        {allAddresses.length > 0 && (
          <div className={styles.cardsGrid}>
            {allAddresses.map((item, index) => (
              <AddressDetailsItem
                key={item?.id || index}
                addressItem={item}
                onEditClick={onEditClick}
                onRemoveClick={handleRemoveClick}
                onMakePrimaryClick={makePrimaryHandler}
                headerRightSlot={
                  item?.is_default_address ? (
                    <span className={styles.defaultAdd}>
                      {tt("resource.common.primary", "Primary")}
                    </span>
                  ) : null
                }
              />
            ))}
          </div>
        )}

        {allAddresses && allAddresses.length === 0 && !addressLoader && (
          <div className={styles.emptyAddressContainer}>
            <p className={styles.emptyAddressText}>
              {tt("resource.common.address.no_saved_addresses", "There are no saved addresses associated with your account at this time.")}
            </p>
            <button
              type="button"
              className={styles.emptyAddressButton}
              onClick={onCreateClick}
            >
              {tt("resource.common.address.add_new_address_caps", "ADD NEW ADDRESS")}
            </button>
          </div>
        )}

        <div className={styles.privacyPolicyContainer}>
          <span className={styles.privacyPolicy}>
            {tt("resource.common.address.privacy_disclaimer", "Your information will be collected and handled in accordance with our ")}
          </span>
          {" "}
          <a
            href="/sections/privacy-policy"
            className={styles.privacyPolicyLink}
          >
            {tt("resource.common.privacy_policy", "Privacy Policy")}
          </a>
        </div>
      </div>

      <Modal
        isOpen={isAddressModalOpen}
        closeDialog={closeAddressModal}
        modalType="center-modal"
        headerClassName={styles.modalHeader}
        containerClassName={styles.modalContainer}
        bodyClassName={styles.modalBody}
        title=""
        ignoreClickOutsideForClass="fydrop"
      >
        {memoizedSelectedAdd || isCreateMode ? (
          <ProfileAddressForm
            key={countryDetails?.meta?.country_code}
            internationalShipping={isInternational}
            formSchema={formSchema}
            addressItem={memoizedSelectedAdd ?? defaultAddressItem}
            isNewAddress={isCreateMode}
            onAddAddress={addAddressHandler}
            onUpdateAddress={updateAddressHandler}
            setI18nDetails={handleCountryChange}
            handleCountrySearch={handleCountrySearch}
            getFilteredCountries={getFilteredCountries}
            selectedCountry={
              memoizedSelectedAdd?.country
                ? memoizedSelectedAdd?.country
                : (selectedCountry?.display_name ??
                    countryDetails?.display_name)
            }
            countryDetails={countryDetails}
            user={userDetails}
            isGuestUser={false}
            onCancel={onCancelClick}
          />
        ) : null}
      </Modal>

      <Modal
        isOpen={showDeleteConfirm}
        closeDialog={cancelRemoveAddress}
        modalType="center-modal"
        title=""
        headerClassName={styles.deleteConfirmModalHeader}
      >
        <div className={styles.deleteConfirmModal}>
          <div className={styles.deleteConfirmTitle}>
            {tt("resource.common.address.confirm_remove_address", "Are you sure you want to remove this address?")}
          </div>
          <div className={styles.deleteConfirmActions}>
            <button
              type="button"
              className={styles.confirmButton}
              onClick={confirmRemoveAddress}
            >
              {tt("resource.common.confirm", "Confirm")}
            </button>
            <button
              type="button"
              className={styles.cancelConfirmButton}
              onClick={cancelRemoveAddress}
            >
              {tt("resource.common.cancel", "Cancel")}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ProfileAddressPage;
