# html.spec.whatwg.org

- **URL:** https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#autofill
- **Citation key:** [html-spec-whatwg5]
- **Quality:** primary
- **Angle/theme:** Forms, errors & authentication
- **Retrieval:** Fetched 2026-11-27 with curl (Safari desktop User-Agent); main content, verbatim, converted from HTML to Markdown; trimmed to the cited section, see the cut note below

---

_Cut note: the page holds all of section 4.10.18 to 4.10.23 (form control infrastructure, common attributes, text selection APIs, constraints, form submission, resetting), far past 6,000 words. Kept only 4.10.19.7 Autofill (4.10.19.7.1 and 4.10.19.7.2), the section the URL fragment points to and which holds the quote the claims rely on. Browser-support annotation boxes dropped. Example values in the token table that name a real person, and example email-style addresses, are replaced with bracketed placeholders; the table's indentation cells that show token nesting are flattened; everything else is verbatim._

##### 4.10.19.7 Autofill

###### 4.10.19.7.1 Autofilling form controls: the `autocomplete` attribute

User agents sometimes have features for helping users fill forms in, for example prefilling the user's address based on earlier user input. The *`autocomplete`* content attribute can be used to hint to the user agent how to, or indeed whether to, provide such a feature.

There are two ways this attribute is used. When wearing the *autofill expectation mantle*, the `autocomplete` attribute describes what input is expected from users. When wearing the *autofill anchor mantle*, the `autocomplete` attribute describes the meaning of the given value.

On an `input` element whose `type` attribute is in the Hidden state, the `autocomplete` attribute wears the autofill anchor mantle. In all other cases, it wears the autofill expectation mantle.

When wearing the autofill expectation mantle, the `autocomplete` attribute, if specified, must have a value that is an ordered set of space-separated tokens consisting of either a single token that is an ASCII case-insensitive match for the string "`off`", or a single token that is an ASCII case-insensitive match for the string "`on`", or autofill detail tokens.

When wearing the autofill anchor mantle, the `autocomplete` attribute, if specified, must have a value that is an ordered set of space-separated tokens consisting of just autofill detail tokens (i.e. the "`on`" and "`off`" keywords are not allowed).

*Autofill detail tokens* are the following, in the order given below:

1. Optionally, a token whose first eight characters are an ASCII case-insensitive match for the string "*`section-`*", meaning that the field belongs to the named group.

   For example, if there are two shipping addresses in the form, then they could be marked up as:

   ```
   <fieldset>
    <legend>Ship the blue gift to...</legend>
    <p> <label> Address:     <textarea name=ba autocomplete="section-blue shipping street-address"></textarea> </label>
    <p> <label> City:        <input name=bc autocomplete="section-blue shipping address-level2"> </label>
    <p> <label> Postal Code: <input name=bp autocomplete="section-blue shipping postal-code"> </label>
   </fieldset>
   <fieldset>
    <legend>Ship the red gift to...</legend>
    <p> <label> Address:     <textarea name=ra autocomplete="section-red shipping street-address"></textarea> </label>
    <p> <label> City:        <input name=rc autocomplete="section-red shipping address-level2"> </label>
    <p> <label> Postal Code: <input name=rp autocomplete="section-red shipping postal-code"> </label>
   </fieldset>
   ```

2. Optionally, a token that is an ASCII case-insensitive match for one of the following strings:

   - "*`shipping`*", meaning the field is part of the shipping address or contact information

   - "*`billing`*", meaning the field is part of the billing address or contact information

3. Either of the following two options:

   - A token that is an ASCII case-insensitive match for one of the following autofill field names, excluding those that are inappropriate for the control:

     - "`name`"

     - "`honorific-prefix`"

     - "`given-name`"

     - "`additional-name`"

     - "`family-name`"

     - "`honorific-suffix`"

     - "`nickname`"

     - "`username`"

     - "`new-password`"

     - "`current-password`"

     - "`one-time-code`"

     - "`organization-title`"

     - "`organization`"

     - "`street-address`"

     - "`address-line1`"

     - "`address-line2`"

     - "`address-line3`"

     - "`address-level4`"

     - "`address-level3`"

     - "`address-level2`"

     - "`address-level1`"

     - "`country`"

     - "`country-name`"

     - "`postal-code`"

     - "`cc-name`"

     - "`cc-given-name`"

     - "`cc-additional-name`"

     - "`cc-family-name`"

     - "`cc-number`"

     - "`cc-exp`"

     - "`cc-exp-month`"

     - "`cc-exp-year`"

     - "`cc-csc`"

     - "`cc-type`"

     - "`transaction-currency`"

     - "`transaction-amount`"

     - "`language`"

     - "`bday`"

     - "`bday-day`"

     - "`bday-month`"

     - "`bday-year`"

     - "`sex`"

     - "`url`"

     - "`photo`"

     (See the table below for descriptions of these values.)

   - The following, in the given order:

     1. Optionally, a token that is an ASCII case-insensitive match for one of the following strings:

        - "*`home`*", meaning the field is for contacting someone at their residence

        - "*`work`*", meaning the field is for contacting someone at their workplace

        - "*`mobile`*", meaning the field is for contacting someone regardless of location

        - "*`fax`*", meaning the field describes a fax machine's contact details

        - "*`pager`*", meaning the field describes a pager's or beeper's contact details

     2. A token that is an ASCII case-insensitive match for one of the following autofill field names, excluding those that are inappropriate for the control:

        - "`tel`"

        - "`tel-country-code`"

        - "`tel-national`"

        - "`tel-area-code`"

        - "`tel-local`"

        - "`tel-local-prefix`"

        - "`tel-local-suffix`"

        - "`tel-extension`"

        - "`email`"

        - "`impp`"

        (See the table below for descriptions of these values.)

4. Optionally, a token that is an ASCII case-insensitive match for the string "*`webauthn`*", meaning the user agent should show public key credentials available via `conditional` mediation when the user interacts with the form control. `webauthn` is only valid for `input` and `textarea` elements.

As noted earlier, the meaning of the attribute and its keywords depends on the mantle that the attribute is wearing.

**When wearing the autofill expectation mantle...**

The "*`off`*" keyword indicates either that the control's input data is particularly sensitive (for example the activation code for a nuclear weapon); or that it is a value that will never be reused (for example a one-time-key for a bank login) and the user will therefore have to explicitly enter the data each time, instead of being able to rely on the UA to prefill the value for them; or that the document provides its own autocomplete mechanism and does not want the user agent to provide autocompletion values.

The "*`on`*" keyword indicates that the user agent is allowed to provide the user with autocompletion values, but does not provide any further information about what kind of data the user might be expected to enter. User agents would have to use heuristics to decide what autocompletion values to suggest.

The autofill field listed above indicates that the user agent is allowed to provide the user with autocompletion values, and specifies what kind of value is expected. The meaning of each such keyword is described in the table below.

If the `autocomplete` attribute is omitted, the default value corresponding to the state of the element's form owner's `autocomplete` attribute is used instead (either "`on`" or "`off`"). If there is no form owner, then the value "`on`" is used.

**When wearing the autofill anchor mantle...**

The autofill field listed above indicates that the value of the particular kind of value specified is that value provided for this element. The meaning of each such keyword is described in the table below.

In this example the page has explicitly specified the currency and amount of the transaction. The form requests a credit card and other billing details. The user agent could use this information to suggest a credit card that it knows has sufficient balance and that supports the relevant currency.

```
<form method=post action="step2.cgi">
 <input type=hidden autocomplete=transaction-currency value="CHF">
 <input type=hidden autocomplete=transaction-amount value="15.00">
 <p><label>Credit card number: <input type=text inputmode=numeric autocomplete=cc-number></label>
 <p><label>Expiry Date: <input type=month autocomplete=cc-exp></label>
 <p><input type=submit value="Continue...">
</form>
```

The *autofill field* keywords relate to each other as described in the table below. Each field name listed on a row of this table corresponds to the meaning given in the cell for that row in the column labeled "Meaning". Some fields correspond to subparts of other fields; for example, a credit card expiry date can be expressed as one field giving both the month and year of expiry ("`cc-exp`"), or as two fields, one giving the month ("`cc-exp-month`") and one the year ("`cc-exp-year`"). In such cases, the names of the broader fields cover multiple rows, in which the narrower fields are defined.

Generally, authors are encouraged to use the broader fields rather than the narrower fields, as the narrower fields tend to expose Western biases. For example, while it is common in some Western cultures to have a given name and a family name, in that order (and thus often referred to as a *first name* and a *surname*), many cultures put the family name first and the given name second, and many others simply have one name (a *mononym*). Having a single field is therefore more flexible.

Some fields are only appropriate for certain form controls. An autofill field name is *inappropriate for a control* if the control does not belong to the group listed for that autofill field in the fifth column of the first row describing that autofill field in the table below. What controls fall into each group is described below the table.

| Field name | Meaning | Canonical Format | Canonical Format Example | Control group |
|---|---|---|---|---|
| "*`name`*" | Full name | Free-form text, no newlines | [example naming a person omitted] | Text |
| "*`honorific-prefix`*" | Prefix or title (e.g. "Mr.", "Ms.", "Dr.", "Mlle") | Free-form text, no newlines | Sir | Text |
| "*`given-name`*" | Given name (in some Western cultures, also known as the *first name*) | Free-form text, no newlines | [example naming a person omitted] | Text |
| "*`additional-name`*" | Additional names (in some Western cultures, also known as *middle names*, forenames other than the first name) | Free-form text, no newlines | John | Text |
| "*`family-name`*" | Family name (in some Western cultures, also known as the *last name* or *surname*) | Free-form text, no newlines | [example naming a person omitted] | Text |
| "*`honorific-suffix`*" | Suffix (e.g. "Jr.", "B.Sc.", "MBASW", "II") | Free-form text, no newlines | OM, KBE, FRS, FREng, FRSA | Text |
| "*`nickname`*" | Nickname, screen name, handle: a typically short name used instead of the full name | Free-form text, no newlines | [example naming a person omitted] | Text |
| "*`organization-title`*" | Job title (e.g. "Software Engineer", "Senior Vice President", "Deputy Managing Director") | Free-form text, no newlines | Professor | Text |
| "*`username`*" | A username | Free-form text, no newlines | [example naming a person omitted] | Username |
| "*`new-password`*" | A new password (e.g. when creating an account or changing a password) | Free-form text, no newlines | GUMFXbadyrS3 | Password |
| "*`current-password`*" | The current password for the account identified by the `username` field (e.g. when logging in) | Free-form text, no newlines | qwerty | Password |
| "*`one-time-code`*" | One-time code used for verifying user identity | Free-form text, no newlines | 123456 | Password |
| "*`organization`*" | Company name corresponding to the person, address, or contact information in the other fields associated with this field | Free-form text, no newlines | World Wide Web Consortium | Text |
| "*`street-address`*" | Street address (multiple lines, newlines preserved) | Free-form text | 32 Vassar Street    MIT Room 32-G524 | Multiline |
| "*`address-line1`*" | Street address (one line per field) | Free-form text, no newlines | 32 Vassar Street | Text |
| "*`address-line2`*" | Free-form text, no newlines | MIT Room 32-G524 | Text |  |
| "*`address-line3`*" | Free-form text, no newlines |  | Text |  |
| "*`address-level4`*" | The most fine-grained administrative level, in addresses with four administrative levels | Free-form text, no newlines |  | Text |
| "*`address-level3`*" | The third administrative level, in addresses with three or more administrative levels | Free-form text, no newlines |  | Text |
| "*`address-level2`*" | The second administrative level, in addresses with two or more administrative levels; in the countries with two administrative levels, this would typically be the city, town, village, or other locality within which the relevant street address is found | Free-form text, no newlines | Cambridge | Text |
| "*`address-level1`*" | The broadest administrative level in the address, i.e. the province within which the locality is found; for example, in the US, this would be the state; in Switzerland it would be the canton; in the UK, the post town | Free-form text, no newlines | MA | Text |
| "*`country`*" | Country code | Valid ISO 3166-1-alpha-2 country code [ISO3166] | US | Text |
| "*`country-name`*" | Country name | Free-form text, no newlines; derived from `country` in some cases | US | Text |
| "*`postal-code`*" | Postal code, post code, ZIP code, CEDEX code (if CEDEX, append "CEDEX", and the *arrondissement*, if relevant, to the `address-level2` field) | Free-form text, no newlines | 02139 | Text |
| "*`cc-name`*" | Full name as given on the payment instrument | Free-form text, no newlines | [example naming a person omitted] | Text |
| "*`cc-given-name`*" | Given name as given on the payment instrument (in some Western cultures, also known as the *first name*) | Free-form text, no newlines | [example naming a person omitted] | Text |
| "*`cc-additional-name`*" | Additional names given on the payment instrument (in some Western cultures, also known as *middle names*, forenames other than the first name) | Free-form text, no newlines |  | Text |
| "*`cc-family-name`*" | Family name given on the payment instrument (in some Western cultures, also known as the *last name* or *surname*) | Free-form text, no newlines | [example naming a person omitted] | Text |
| "*`cc-number`*" | Code identifying the payment instrument (e.g. the credit card number) | ASCII digits | 4114360123456785 | Text |
| "*`cc-exp`*" | Expiration date of the payment instrument | Valid month string | 2014-12 | Month |
| "*`cc-exp-month`*" | Month component of the expiration date of the payment instrument | Valid integer in the range 1..12 | 12 | Numeric |
| "*`cc-exp-year`*" | Year component of the expiration date of the payment instrument | Valid integer greater than zero | 2014 | Numeric |
| "*`cc-csc`*" | Security code for the payment instrument (also known as the card security code (CSC), card validation code (CVC), card verification value (CVV), signature panel code (SPC), credit card ID (CCID), etc.) | ASCII digits | 419 | Text |
| "*`cc-type`*" | Type of payment instrument | Free-form text, no newlines | Visa | Text |
| "*`transaction-currency`*" | The currency that the user would prefer the transaction to use | ISO 4217 currency code [ISO4217] | GBP | Text |
| "*`transaction-amount`*" | The amount that the user would like for the transaction (e.g. when entering a bid or sale price) | Valid floating-point number | 401.00 | Numeric |
| "*`language`*" | Preferred language | Valid BCP 47 language tag [BCP47] | en | Text |
| "*`bday`*" | Birthday | Valid date string | 1955-06-08 | Date |
| "*`bday-day`*" | Day component of birthday | Valid integer in the range 1..31 | 8 | Numeric |
| "*`bday-month`*" | Month component of birthday | Valid integer in the range 1..12 | 6 | Numeric |
| "*`bday-year`*" | Year component of birthday | Valid integer greater than zero | 1955 | Numeric |
| "*`sex`*" | Gender identity (e.g. Female, Fa'afafine) | Free-form text, no newlines | Male | Text |
| "*`url`*" | Home page or other web page corresponding to the company, person, address, or contact information in the other fields associated with this field | Valid URL string | [example naming a person omitted] | URL |
| "*`photo`*" | Photograph, icon, or other image corresponding to the company, person, address, or contact information in the other fields associated with this field | Valid URL string | [example naming a person omitted] | URL |
| "*`tel`*" | Full telephone number, including country code | ASCII digits and U+0020 SPACE characters, prefixed by a U+002B PLUS SIGN character (+) | +1 617 253 5702 | Tel |
| "*`tel-country-code`*" | Country code component of the telephone number | ASCII digits prefixed by a U+002B PLUS SIGN character (+) | +1 | Text |
| "*`tel-national`*" | Telephone number without the country code component, with a country-internal prefix applied if applicable | ASCII digits and U+0020 SPACE characters | 617 253 5702 | Text |
| "*`tel-area-code`*" | Area code component of the telephone number, with a country-internal prefix applied if applicable | ASCII digits | 617 | Text |
| "*`tel-local`*" | Telephone number without the country code and area code components | ASCII digits | 2535702 | Text |
| "*`tel-local-prefix`*" | First part of the component of the telephone number that follows the area code, when that component is split into two components | ASCII digits | 253 | Text |
| "*`tel-local-suffix`*" | Second part of the component of the telephone number that follows the area code, when that component is split into two components | ASCII digits | 5702 | Text |
| "*`tel-extension`*" | Telephone number internal extension code | ASCII digits | 1000 | Text |
| "*`email`*" | Email address | Valid email address | [example naming a person omitted] | Username |
| "*`impp`*" | URL representing an instant messaging protocol endpoint (for example, "`aim:goim?screenname=example`" or "`xmpp:[example address omitted]`") | Valid URL string | [example naming a person omitted] | URL |

The groups correspond to controls as follows:

***Text***

`input` elements with a `type` attribute in the Hidden state

`input` elements with a `type` attribute in the Text state

`input` elements with a `type` attribute in the Search state

`textarea` elements

`select` elements

***Multiline***

`input` elements with a `type` attribute in the Hidden state

`textarea` elements

`select` elements

***Password***

`input` elements with a `type` attribute in the Hidden state

`input` elements with a `type` attribute in the Text state

`input` elements with a `type` attribute in the Search state

`input` elements with a `type` attribute in the Password state

`textarea` elements

`select` elements

***URL***

`input` elements with a `type` attribute in the Hidden state

`input` elements with a `type` attribute in the Text state

`input` elements with a `type` attribute in the Search state

`input` elements with a `type` attribute in the URL state

`textarea` elements

`select` elements

***Username***

`input` elements with a `type` attribute in the Hidden state

`input` elements with a `type` attribute in the Text state

`input` elements with a `type` attribute in the Search state

`input` elements with a `type` attribute in the Email state

`textarea` elements

`select` elements

***Tel***

`input` elements with a `type` attribute in the Hidden state

`input` elements with a `type` attribute in the Text state

`input` elements with a `type` attribute in the Search state

`input` elements with a `type` attribute in the Telephone state

`textarea` elements

`select` elements

***Numeric***

`input` elements with a `type` attribute in the Hidden state

`input` elements with a `type` attribute in the Text state

`input` elements with a `type` attribute in the Search state

`input` elements with a `type` attribute in the Number state

`textarea` elements

`select` elements

***Month***

`input` elements with a `type` attribute in the Hidden state

`input` elements with a `type` attribute in the Text state

`input` elements with a `type` attribute in the Search state

`input` elements with a `type` attribute in the Month state

`textarea` elements

`select` elements

***Date***

`input` elements with a `type` attribute in the Hidden state

`input` elements with a `type` attribute in the Text state

`input` elements with a `type` attribute in the Search state

`input` elements with a `type` attribute in the Date state

`textarea` elements

`select` elements

**Address levels**: The "`address-level1`" – "`address-level4`" fields are used to describe the locality of the street address. Different locales have different numbers of levels. For example, the US uses two levels (state and town), the UK uses one or two depending on the address (the post town, and in some cases the locality), and China can use three (province, city, district). The "`address-level1`" field represents the widest administrative division. Different locales order the fields in different ways; for example, in the US the town (level 2) precedes the state (level 1); while in Japan the prefecture (level 1) precedes the city (level 2) which precedes the district (level 3). Authors are encouraged to provide forms that are presented in a way that matches the country's conventions (hiding, showing, and rearranging fields accordingly as the user changes the country).

###### 4.10.19.7.2 Processing model

Each `input` element to which the `autocomplete` attribute applies, each `select` element, and each `textarea` element, has an *autofill hint set*, an *autofill scope*, an *autofill field name*, a *non-autofill credential type*, and an *IDL-exposed autofill value*.

The autofill field name specifies the specific kind of data expected in the field, e.g. "`street-address`" or "`cc-exp`".

The autofill hint set identifies what address or contact information type the user agent is to look at, e.g. "`shipping` `fax`" or "`billing`".

The non-autofill credential type identifies a type of credential that may be offered by the user agent when the user interacts with the field alongside other autofill field values. If this value is "`webauthn`" instead of null, selecting a credential of that type will resolve a pending `conditional` mediation `navigator.credentials.get()` request, instead of autofilling the field.

For example, a sign-in page could instruct the user agent to either autofill a saved password, or show a public key credential that will resolve a pending `navigator.credentials.get()` request. A user can select either to sign-in.

```
<input name=password type=password autocomplete="current-password webauthn">
```

The autofill scope identifies the group of fields whose information concerns the same subject, and consists of the autofill hint set with, if applicable, the "`section-*`" prefix, e.g. "`billing`", "`section-parent shipping`", or "`section-child shipping home`".

These values are defined as the result of running the following algorithm:

1. If the element has no `autocomplete` attribute, then jump to the step labeled *default*.

2. Let *tokens* be the result of splitting the attribute's value on ASCII whitespace.

3. If *tokens* is empty, then jump to the step labeled *default*.

4. Let *index* be the index of the last token in *tokens*.

5. Let *field* be the *index*th token in *tokens*.

6. Let *category* be the result of determining a field's category given *field*.

7. If *category* is null, then jump to the step labeled *default*.

8. If *category* is Off or Automatic, and either *tokens*'s size is greater than 1 or the element's `autocomplete` attribute is wearing the autofill anchor mantle, then jump to the step labeled *default*.

9. If *category* is Off, set the element's autofill field name to the string "`off`", set its autofill hint set to empty, and set its IDL-exposed autofill value to the string "`off`". Then, return.

10. If *category* is Automatic, set the element's autofill field name to the string "`on`", set its autofill hint set to empty, and set its IDL-exposed autofill value to the string "`on`". Then, return.

11. Let *scope tokens* be an empty list.

12. Let *hint tokens* be an empty set.

13. Let *credential type* be null.

14. Let *IDL value* have the same value as *field*.

15. If *category* is Credential and the *index*th token in *tokens* is an ASCII case-insensitive match for "`webauthn`", then run the substeps that follow:

    1. Set *credential type* to "`webauthn`".

    2. If the *index*th token in *tokens* is the first entry, then skip to the step labeled *done*.

    3. Decrement *index* by one.

    4. Set *category* to the result of determining a field's category given the *index*th token in *tokens*.

    5. If *category* is not Normal and *category* is not Contact, then jump to the step labeled *default*.

    6. Set *IDL value* to the concatenation of the *index*th token in *tokens*, a U+0020 SPACE character, and the previous value of *IDL value*.

16. If the *index*th token in *tokens* is the first entry, then skip to the step labeled *done*.

17. Decrement *index* by one.

18. If *category* is Contact and the *index*th token in *tokens* is an ASCII case-insensitive match for one of the strings in the following list:

    - "`home`"

    - "`work`"

    - "`mobile`"

    - "`fax`"

    - "`pager`"

    then:

    1. Let *contact* be the matching string from the list above.

    2. Insert *contact* at the start of *scope tokens*.

    3. Add *contact* to *hint tokens*.

    4. Let *IDL value* be the concatenation of *contact*, a U+0020 SPACE character, and the previous value of *IDL value*.

    5. If the *index*th entry in *tokens* is the first entry, then skip to the step labeled *done*.

    6. Decrement *index* by one.

19. If the *index*th token in *tokens* is an ASCII case-insensitive match for one of the strings in the following list:

    - "`shipping`"

    - "`billing`"

    then:

    1. Let *mode* be the matching string from the list above.

    2. Insert *mode* at the start of *scope tokens*.

    3. Add *mode* to *hint tokens*.

    4. Let *IDL value* be the concatenation of *mode*, a U+0020 SPACE character, and the previous value of *IDL value*.

    5. If the *index*th entry in *tokens* is the first entry, then skip to the step labeled *done*.

    6. Decrement *index* by one.

20. If the *index*th entry in *tokens* is not the first entry, then jump to the step labeled *default*.

21. If the first eight characters of the *index*th token in *tokens* are not an ASCII case-insensitive match for the string "`section-`", then jump to the step labeled *default*.

22. Let *section* be the *index*th token in *tokens*, converted to ASCII lowercase.

23. Insert *section* at the start of *scope tokens*.

24. Let *IDL value* be the concatenation of *section*, a U+0020 SPACE character, and the previous value of *IDL value*.

25. *Done*: Set the element's autofill hint set to *hint tokens*.

26. Set the element's non-autofill credential type to *credential type*.

27. Set the element's autofill scope to *scope tokens*.

28. Set the element's autofill field name to *field*.

29. Set the element's IDL-exposed autofill value to *IDL value*.

30. Return.

31. *Default*: Set the element's IDL-exposed autofill value to the empty string, and its autofill hint set and autofill scope to empty.

32. If the element's `autocomplete` attribute is wearing the autofill anchor mantle, then set the element's autofill field name to the empty string and return.

33. Let *form* be the element's form owner, if any, or null otherwise.

34. If *form* is not null and *form*'s `autocomplete` attribute is in the Off state, then set the element's autofill field name to "`off`".

    Otherwise, set the element's autofill field name to "`on`".

To *determine a field's category*, given *field*:

1. If the *field* is not an ASCII case-insensitive match for one of the tokens given in the first column of the following table, then return null.

   | Token | Category |
   |---|---|
   | "`off`" | Off |
   | "`on`" | Automatic |
   | "`name`" | Normal |
   | "`honorific-prefix`" | Normal |
   | "`given-name`" | Normal |
   | "`additional-name`" | Normal |
   | "`family-name`" | Normal |
   | "`honorific-suffix`" | Normal |
   | "`nickname`" | Normal |
   | "`organization-title`" | Normal |
   | "`username`" | Normal |
   | "`new-password`" | Normal |
   | "`current-password`" | Normal |
   | "`one-time-code`" | Normal |
   | "`organization`" | Normal |
   | "`street-address`" | Normal |
   | "`address-line1`" | Normal |
   | "`address-line2`" | Normal |
   | "`address-line3`" | Normal |
   | "`address-level4`" | Normal |
   | "`address-level3`" | Normal |
   | "`address-level2`" | Normal |
   | "`address-level1`" | Normal |
   | "`country`" | Normal |
   | "`country-name`" | Normal |
   | "`postal-code`" | Normal |
   | "`cc-name`" | Normal |
   | "`cc-given-name`" | Normal |
   | "`cc-additional-name`" | Normal |
   | "`cc-family-name`" | Normal |
   | "`cc-number`" | Normal |
   | "`cc-exp`" | Normal |
   | "`cc-exp-month`" | Normal |
   | "`cc-exp-year`" | Normal |
   | "`cc-csc`" | Normal |
   | "`cc-type`" | Normal |
   | "`transaction-currency`" | Normal |
   | "`transaction-amount`" | Normal |
   | "`language`" | Normal |
   | "`bday`" | Normal |
   | "`bday-day`" | Normal |
   | "`bday-month`" | Normal |
   | "`bday-year`" | Normal |
   | "`sex`" | Normal |
   | "`url`" | Normal |
   | "`photo`" | Normal |
   | "`tel`" | Contact |
   | "`tel-country-code`" | Contact |
   | "`tel-national`" | Contact |
   | "`tel-area-code`" | Contact |
   | "`tel-local`" | Contact |
   | "`tel-local-prefix`" | Contact |
   | "`tel-local-suffix`" | Contact |
   | "`tel-extension`" | Contact |
   | "`email`" | Contact |
   | "`impp`" | Contact |
   | "`webauthn`" | Credential |

2. Return the value of the cell in the second column of that row.

---

For the purposes of autofill, a *control's data* depends on the kind of control:

**An `input` element with its `type` attribute in the Email state and with the `multiple` attribute specified**

The element's value*s*.

**Any other `input` element**

**A `textarea` element**

The element's value.

**A `select` element with its `multiple` attribute specified**

The `option` elements in the `select` element's list of options that have their selectedness set to true.

**Any other `select` element**

The `option` element in the `select` element's list of options that has its selectedness set to true.

---

How to process the autofill hint set, autofill scope, and autofill field name depends on the mantle that the `autocomplete` attribute is wearing.

**When wearing the autofill expectation mantle...**

When an element's autofill field name is "`off`", the user agent should not remember the control's data, and should not offer past values to the user.

In addition, when an element's autofill field name is "`off`", values are reset when reactivating a document.

Banks frequently do not want UAs to prefill login information:

```
<p><label>Account: <input type="text" name="ac" autocomplete="off"></label></p>
<p><label>PIN: <input type="password" name="pin" autocomplete="off"></label></p>
```

When an element's autofill field name is *not* "`off`", the user agent may store the control's data, and may offer previously stored values to the user.

For example, suppose a user visits a page with this control:

```
<select name="country">
 <option>Afghanistan
 <option>Albania
 <option>Algeria
 <option>Andorra
 <option>Angola
 <option>Antigua and Barbuda
 <option>Argentina
 <option>Armenia
 <!-- ... -->
 <option>Yemen
 <option>Zambia
 <option>Zimbabwe
</select>
```

This might render as follows:

[Image: A drop-down control with a long alphabetical list of countries.]

Suppose that on the first visit to this page, the user selects "Zambia". On the second visit, the user agent could duplicate the entry for Zambia at the top of the list, so that the interface instead looks like this:

[Image: The same drop-down control with the alphabetical list of countries, but with Zambia as an entry at the top.]

When the autofill field name is "`on`", the user agent should attempt to use heuristics to determine the most appropriate values to offer the user, e.g. based on the element's `name` value, the position of the element in its tree, what other fields exist in the form, and so forth.

When the autofill field name is one of the names of the autofill fields described above, the user agent should provide suggestions that match the meaning of the field name as given in the table earlier in this section. The autofill hint set should be used to select amongst multiple possible suggestions.

For example, if a user once entered one address into fields that used the "`shipping`" keyword, and another address into fields that used the "`billing`" keyword, then in subsequent forms only the first address would be suggested for form controls whose autofill hint set contains the keyword "`shipping`". Both addresses might be suggested, however, for address-related form controls whose autofill hint set does not contain either keyword.

**When wearing the autofill anchor mantle...**

When the autofill field name is not the empty string, then the user agent must act as if the user had specified the control's data for the given autofill hint set, autofill scope, and autofill field name combination.

When the user agent *autofills form controls*, elements with the same form owner and the same autofill scope must use data relating to the same person, address, payment instrument, and contact details. When a user agent autofills "`country`" and "`country-name`" fields with the same form owner and autofill scope, and the user agent has a value for the `country`" field(s), then the "`country-name`" field(s) must be filled using a human-readable name for the same country. When a user agent fills in multiple fields at once, all fields with the same autofill field name, form owner, and autofill scope must be filled with the same value.

Suppose a user agent knows of two phone numbers, +1 555 123 1234 and +1 555 666 7777. It would not be conforming for the user agent to fill a field with `autocomplete="shipping tel-local-prefix"` with the value "123" and another field in the same form with `autocomplete="shipping tel-local-suffix"` with the value "7777". The only valid prefilled values given the aforementioned information would be "123" and "1234", or "666" and "7777", respectively.

Similarly, if a form for some reason contained both a "`cc-exp`" field and a "`cc-exp-month`" field, and the user agent prefilled the form, then the month component of the former would have to match the latter.

This requirement interacts with the autofill anchor mantle also. Consider the following markup snippet:

```
<form>
 <input type=hidden autocomplete="nickname" value="TreePlate">
 <input type=text autocomplete="nickname">
</form>
```

The only value that a conforming user agent could suggest in the text control is "TreePlate", the value given by the hidden `input` element.

The "`section-*`" tokens in the autofill scope are opaque; user agents must not attempt to derive meaning from the precise values of these tokens.

For example, it would not be conforming if the user agent decided that it should offer the address it knows to be the user's daughter's address for "`section-child`" and the addresses it knows to be the user's spouses' addresses for "`section-spouse`".

The autocompletion mechanism must be implemented by the user agent acting as if the user had modified the control's data, and must be done at a time where the element is mutable (e.g. just after the element has been inserted into the document, or when the user agent stops parsing). User agents must only prefill controls using values that the user could have entered.

For example, if a `select` element only has `option` elements with values "Steve" and "Rebecca", "Jay", and "Bob", and has an autofill field name "`given-name`", but the user agent's only idea for what to prefill the field with is "Evan", then the user agent cannot prefill the field. It would not be conforming to somehow set the `select` element to the value "Evan", since the user could not have done so themselves.

A user agent prefilling a form control must not discriminate between form controls that are in a document tree and those that are connected; that is, it is not conforming to make the decision on whether or not to autofill based on whether the element's root is a shadow root versus a `Document`.

A user agent prefilling a form control's value must not cause that control to suffer from a type mismatch, suffer from being too long, suffer from being too short, suffer from an underflow, suffer from an overflow, or suffer from a step mismatch. A user agent prefilling a form control's value must not cause that control to suffer from a pattern mismatch either. Where possible given the control's constraints, user agents must use the format given as canonical in the aforementioned table. Where it's not possible for the canonical format to be used, user agents should use heuristics to attempt to convert values so that they can be used.

For example, if the user agent knows that the user's middle name is "Ines", and attempts to prefill a form control that looks like this:

```
<input name=middle-initial maxlength=1 autocomplete="additional-name">
```

...then the user agent could convert "Ines" to "I" and prefill it that way.

A more elaborate example would be with month values. If the user agent knows that the user's birthday is the 27th of July 2012, then it might try to prefill all of the following controls with slightly different values, all driven from this information:

| <input name=b type=month autocomplete="bday"> | 2012-07 | The day is dropped since the Month state only accepts a month/year combination. (Note that this example is non-conforming, because the autofill field name `bday` is not allowed with the Month state.) |
|---|---|---|
| <select name=c autocomplete="bday"> <option>Jan <option>Feb *...* <option>Jul <option>Aug *...* </select> | July | The user agent picks the month from the listed options, either by noticing there are twelve options and picking the 7th, or by recognizing that one of the strings (three characters "Jul" followed by a newline and a space) is a close match for the name of the month (July) in one of the user agent's supported languages, or through some other similar mechanism. |
| <input name=a type=number min=1 max=12 autocomplete="bday-month"> | 7 | User agent converts "July" to a month number in the range 1..12, like the field. |
| <input name=a type=number min=0 max=11 autocomplete="bday-month"> | 6 | User agent converts "July" to a month number in the range 0..11, like the field. |
| <input name=a type=number min=1 max=11 autocomplete="bday-month"> |  | User agent doesn't fill in the field, since it can't make a good guess as to what the form expects. |

A user agent may allow the user to override an element's autofill field name, e.g. to change it from "`off`" to "`on`" to allow values to be remembered and prefilled despite the page author's objections, or to always "`off`", never remembering values.

More specifically, user agents may in particular consider replacing the autofill field name of form controls that match the description given in the first column of the following table, when their autofill field name is either "`on`" or "`off`", with the value given in the second cell of that row. If this table is used, the replacements must be done in tree order, since all but the first row references the autofill field name of earlier elements. When the descriptions below refer to form controls being preceded or followed by others, they mean in the list of listed elements that share the same form owner.

| Form control | New autofill field name |
|---|---|
| an `input` element whose `type` attribute is in the Text state that is followed by an `input` element whose `type` attribute is in the Password state | "`username`" |
| an `input` element whose `type` attribute is in the Password state that is preceded by an `input` element whose autofill field name is "`username`" | "`current-password`" |
| an `input` element whose `type` attribute is in the Password state that is preceded by an `input` element whose autofill field name is "`current-password`" | "`new-password`" |
| an `input` element whose `type` attribute is in the Password state that is preceded by an `input` element whose autofill field name is "`new-password`" | "`new-password`" |

The *`autocomplete`* IDL attribute, on getting, must return the element's IDL-exposed autofill value.
