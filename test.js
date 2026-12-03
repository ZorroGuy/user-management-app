string standalone.CSEL_E_SIGN_JSON_PAYLOAD(Int loan_application_id,String template_id)
{
Generate_URL = "/v1/features/CHOLA_INTERNAL/actions/generate_document";
get_loan_application = zoho.crm.getRecordById("Accounts",loan_application_id);
get_config_module = zoho.crm.searchRecords("Configuration_Module","(Name:equals:" + template_id + ")");
// info get_config_module;
get_post_sanction = zoho.crm.getRelatedRecords("Post_Sanction","Accounts",loan_application_id);
info template_id;
try 
{
	if(template_id == "CIFCL Consent Letter")
	{
		//CIFCL - start /// ifNull(get_loan_application.get("Disbursal_Date_and_Time").todate(),"")
		//fetching Employee_code usiNG APi
		PAN_PAYLOAD = Map();
		PAN_LIST = List();
		PAN_LIST.add(get_loan_application.get("Entity_PAN"));
		PAN_PAYLOAD.put("PAN_NO",PAN_LIST);
		try 
		{
			CIFCL_EMPLOYEE_CODE = standalone.CSEL_API_MANAGER(loan_application_id,"CIFCL_EMPLOYEE_CODE_USING_PAN_MOBILE",PAN_PAYLOAD.tomap(),null);
			CIFCL_EMP_CODE = CIFCL_EMPLOYEE_CODE.getJSON("data").get(0).getJSON("EMPLOYEE_CODE");
		}
		catch (err)
		{
			CIFCL_EMP_CODE = "XXXXXX";
		}
		// 		info CIFCL_EMPLOYEE_CODE;
		get_employement_details = zoho.crm.searchRecords("Employment_Details","(Loan_Application:equals:" + loan_application_id + ")");
		E_SIGN_PAYLOAD = Map();
		E_SIGN_PAYLOAD.put("templateId",get_config_module.get(0).get("Value"));
		E_SIGN_PAYLOAD.put("employee_name",get_loan_application.get("Name1"));
		E_SIGN_PAYLOAD.put("employee_code",CIFCL_EMP_CODE);
		E_SIGN_PAYLOAD.put("employee_department",get_employement_details.get(0).get("Dept"));
		E_SIGN_PAYLOAD.put("employee_designation",get_employement_details.get(0).get("Designation"));
		E_SIGN_PAYLOAD.put("employee_location",get_employement_details.get(0).get("Office_City"));
		E_SIGN_PAYLOAD.put("employee_loan_amount",get_loan_application.get("Sanctioned_Loan_Amount"));
		E_SIGN_PAYLOAD.put("employee_loan_application_number",get_loan_application.get("Loan_Application_No"));
		E_SIGN_PAYLOAD.put("employee_loan_date",zoho.currentdate);
		E_SIGN_PAYLOAD.put("place",get_employement_details.get(0).get("Office_City"));
		E_SIGN_PAYLOAD.put("date",zoho.currentdate);
		// 			info E_SIGN_PAYLOAD;
		//CIFCL - end	
	}
	else if(template_id == "Internal BT")
	{
		Applicant_data = zoho.crm.getRelatedRecords("Contacts","Accounts",loan_application_id);
		// verification_data = zoho.crm.getRelatedRecords("Applicants_Details","Accounts",loan_application_id);
		///
		query = "select id, Type_of_Applicant from Applicants_Details where (Name='" + Applicant_data.get(0).get("LAN_NO") + "' and Type_of_Applicant='Applicant')  order by Created_Time desc limit 0,10";
		queryMap = Map();
		queryMap.put("select_query",query);
		resp = invokeurl
		[
			url :"https://www.zohoapis.in/crm/v8/coql"
			type :POST
			parameters:queryMap.toString()
			connection:"zohocrmall"
		];
		info resp;
		info resp.get("data").get(0).get("id");
		verification_data = resp.get("data");
		////
		E_SIGN_PAYLOAD = Map();
		E_SIGN_PAYLOAD.put("templateId",get_config_module.get(0).get("Value"));
		E_SIGN_PAYLOAD.put("date",zoho.currentdate);
		if(get_loan_application.get("Constitution_Type") == "Partnership" || get_loan_application.get("Constitution_Type") == "Private Ltd" || get_loan_application.get("Constitution_Type") == "Public Ltd" || get_loan_application.get("Constitution_Type") == "Limited Liability Partnership" || get_loan_application.get("Constitution_Type") == "HUF" || get_loan_application.get("Constitution_Type") == "Trust" || get_loan_application.get("Constitution_Type") == "Society" || get_loan_application.get("Constitution_Type") == "OPC - One Person Company" || get_loan_application.get("Constitution_Type") == "Sole Proprietor" && get_loan_application.get("Sub_Loan_Type") == "BL Non Individual")
		{
			E_SIGN_PAYLOAD.put("entity_or_applicant_name",get_loan_application.get("Entity_Name"));
		}
		else
		{
			E_SIGN_PAYLOAD.put("entity_or_applicant_name",get_loan_application.get("Name1"));
		}
		E_SIGN_PAYLOAD.put("applicant_name",get_loan_application.get("Name1"));
		E_SIGN_PAYLOAD.put("insurer1_type","Borrower");
		//Existing loan agreement number
		get_verification = zoho.crm.getRecordById("Applicants_Details",verification_data.get(0).get("id"));
		Existing_Loan_Agreement_no = "";
		Existing_Loan_amount = "";
		payees_list = List();
		Count = 1;
		old_agreement_no = "";
		foreclosure_sum = 0;
		for each  fore_sum in get_verification.get("Fore_Closure_Details")
		{
			foreclosure_sum = foreclosure_sum + fore_sum.get("Fore_Closure_Amount_With_FC_Charges");
		}
		for each  app_no in get_verification.get("Posidex")
		{
			if(app_no.get("CSEL_Top_up") == "Yes" && app_no.get("Agreement_No") != null)
			{
				Internal_Amount_value = 0;
				for each  fore_sum_unique in get_verification.get("Fore_Closure_Details")
				{
					if(fore_sum_unique.get("Loan_Agreement_No") == app_no.get("Agreement_No"))
					{
						Internal_Amount_value = fore_sum_unique.get("Fore_Closure_Amount_With_FC_Charges");
					}
				}
				//list_of_existing_account
				Existing_Loan_Agreement_no = Existing_Loan_Agreement_no + if(Existing_Loan_Agreement_no.len() > 0,", " + app_no.get("Agreement_No"),app_no.get("Agreement_No"));
				//list_of_existing_amount
				Existing_Loan_amount = Existing_Loan_amount + if(Existing_Loan_amount.len() > 0,", " + ifNull(app_no.get("Loan_Amount").toNumber(),0),ifNull(app_no.get("Loan_Amount").toNumber(),0));
				//appending the payees_list
				payees_map = Map();
				payees_map.put("Sr_no",Count);
				payees_map.put("Payees_Name","Cholamandalam Investment and Finance Company Limited");
				payees_map.put("Internal_Account_no",app_no.get("Agreement_No"));
				payees_map.put("Internal_IFSC","-");
				payees_map.put("Internal_Amount","Rs. " + Internal_Amount_value + "/-");
				old_agreement_no = old_agreement_no + app_no.get("Agreement_No");
				payees_list.add(payees_map);
				Count = Count + 1;
			}
		}
		//comma seperated logic;
		formatted_Existing_Loan_no = if(Existing_Loan_Agreement_no.contains(","),Existing_Loan_Agreement_no.toList(",").reverse().replaceFirst(","," dna ").toList().reverse(),Existing_Loan_Agreement_no);
		formatted_Existing_Loan_amount = if(Existing_Loan_amount.contains(","),Existing_Loan_amount.toList(",").reverse().replaceFirst(","," dna ").toList().reverse(),Existing_Loan_amount);
		E_SIGN_PAYLOAD.put("Existing_Loan_Agreement_no",formatted_Existing_Loan_no);
		E_SIGN_PAYLOAD.put("Existing_Loan_Amount",formatted_Existing_Loan_amount);
		//Existing LMS API has to be called and need to be added in the above list
		queryMap = {"select_query":"select Response from Logger where (Application_Number=" + get_loan_application.get("Loan_Application_No") + "and Applicant_PAN=" + get_loan_application.get("Entity_PAN") + ") and (Name='POS Waiver') order by Created_Time desc limit 0,1"};
		response = invokeurl
		[
			url :"https://www.zohoapis.in/crm/v8/coql"
			type :POST
			parameters:queryMap.toString()
			connection:"zohocrmall"
		];
		// 		info response;
		Old_aggrement_values = response.get("data").get(0).get("Response").get("data").get("execution_path").get(0).get("response").get("response_body").toJSONList();
		existing_CO_app_pan = List();
		for each  elem in Old_aggrement_values
		{
			for each  agg_val in old_agreement_no.tolist()
			{
				if(elem.getJSON("AGREEMENTNO") == agg_val && ifNull(elem.getJSON("COAPPLICANT_PAN_NO"),"").len() == 10)
				{
					existing_CO_app_pan.add(elem.getJSON("COAPPLICANT_PAN_NO"));
				}
				if(elem.getJSON("AGREEMENTNO") == agg_val && ifNull(elem.getJSON("GUARANTOR_PAN_NO"),"").len() == 10)
				{
					existing_CO_app_pan.add(elem.getJSON("GUARANTOR_PAN_NO"));
				}
			}
		}
		full_name = "";
		count = 1;
		combined_applicants = "";
		co_app_flag = false;
		current_CO_app_pan = list();
		co_app_count = 1;
		for each  applicant_data in Applicant_data
		{
			if(applicant_data.get("Applicants_Type") == "Co-applicant")
			{
				E_SIGN_PAYLOAD.put("co_applicant" + co_app_count + "_name",applicant_data.get("Applicant_Name"));
				current_CO_app_pan.add(applicant_data.get("Co_App_PAN_No"));
				E_SIGN_PAYLOAD.put("insurer" + (count + 1) + "_type","Co-Borrower-" + count);
				combined_applicants = combined_applicants + applicant_data.get("Applicant_Name") + if(count == Applicant_data.size() - 1,"",", ");
				count = count + 1;
				co_app_count = co_app_count + 1;
				co_app_flag = true;
			}
			else if(applicant_data.get("Applicants_Type") == "Applicant")
			{
				full_name = ifnull(applicant_data.get("Full_Name"),"");
				full_name = if(applicant_data.get("Constitution_Type") == "Sole Proprietor" && applicant_data.get("Applicant_Sub_Loan_Type") == "BL Non Individual",applicant_data.get("Entity_Name"),full_name);
			}
			else
			{
				current_CO_app_pan.add(applicant_data.get("Guarantor_PAN_No"));
				combined_applicants = combined_applicants + applicant_data.get("Applicant_Name") + if(count == Applicant_data.size() - 1,"",", ");
				count = count + 1;
				co_app_flag = true;
			}
		}
		// 		info existing_CO_app_pan + " " + current_CO_app_pan;
		//need to add the co applicant logic
		dynamic_borrower_co_borrower = if(current_CO_app_pan.sort() != existing_CO_app_pan.sort() && co_app_flag,true,false);
		// 		info dynamic_borrower_co_borrower;
		// 		dynamic_borrower_co_borrower = if(true,true,false);
		combined_applicants = if(combined_applicants.contains(","),combined_applicants.toList(",").reverse().replaceFirst(","," dna ").toList().reverse(),combined_applicants);
		applicant_dynamic_content = if(dynamic_borrower_co_borrower,combined_applicants,"");
		E_SIGN_PAYLOAD.put("dynamic_borrower_co_borrower",dynamic_borrower_co_borrower);
		E_SIGN_PAYLOAD.put("combined_applicant",combined_applicants);
		E_SIGN_PAYLOAD.put("Sanctioned_Date",if(get_post_sanction.get(0).get("KFS_Completed_DT"),get_post_sanction.get(0).get("KFS_Completed_DT").todate(),zoho.currentdate));
		E_SIGN_PAYLOAD.put("E_Sign_Date",zoho.currentdate);
		E_SIGN_PAYLOAD.put("Sanctioned_Loan_Amount",get_loan_application.get("Sanctioned_Loan_Amount"));
		E_SIGN_PAYLOAD.put("Disbursing_bank_account_No",get_post_sanction.get(0).get("Bank_Name") + "(" + get_post_sanction.get(0).get("Change_bank_account_number").get("name") + ")");
		BPI_Charges_CALCULATION = standalone.CSEL_BT_TRANSFER_CALCULATION(loan_application_id);
		E_SIGN_PAYLOAD.put("Total_external_Amount",foreclosure_sum);
		//exess_amount for payee
		excess_amount_map = Map();
		excess_amount_map.put("Sr_no",Count);
		excess_amount_map.put("Payees_Name",E_SIGN_PAYLOAD.get("entity_or_applicant_name"));
		excess_amount_map.put("Internal_Account_no","A/C No." + get_post_sanction.get(0).get("Change_bank_account_number").get("name"));
		excess_amount_map.put("Internal_IFSC",get_post_sanction.get(0).get("Bank_Name") + " & " + get_post_sanction.get(0).get("IFSC_Code"));
		excess_amount_map.put("Internal_Amount","-");
		payees_list.add(excess_amount_map);
		E_SIGN_PAYLOAD.put("payees",payees_list);
		page_settings = Map();
		productFlag = if(get_loan_application.get("Loan_Product_Type").equalsIgnoreCase("Business Loan"),true,false);
		Sub_Loan_Type = ifnull(get_loan_application.get("Sub_Loan_Type"),"");
		forFlag = if(Sub_Loan_Type.equalsIgnoreCase("BL SENP Individual") && get_loan_application.get("Constitution_Type").equalsIgnoreCase("Sole Proprietor"),false,true);
		page_settings.put("show_footer",productFlag && forFlag);
		E_SIGN_PAYLOAD.put("page-settings",page_settings);
		E_SIGN_PAYLOAD.put("For_Applicant_Value",full_name);
		info E_SIGN_PAYLOAD;
	}
	else if(template_id == "NOC-VF")
	{
		//VF - start	
		query = "select Full_Name,Kyc_Address,Primary_Business_Address,Constitution_Type,Loan_Type,Applicants_Type from Contacts where Account_Name=" + loan_application_id + "order by Applicants_Type asc limit 0, 2";
		query_map = Map();
		query_map.put("select_query",query);
		get_applicants_data = invokeurl
		[
			url :"https://www.zohoapis.in/crm/v8/coql"
			type :POST
			parameters:query_map.toString()
			connection:"zohocrmall"
		];
		// 		info get_applicants_data;
		E_SIGN_PAYLOAD = Map();
		E_SIGN_PAYLOAD.put("templateId",get_config_module.get(0).get("Value"));
		E_SIGN_PAYLOAD.put("date",zoho.currentdate);
		E_SIGN_PAYLOAD.put("place",get_loan_application.get("City"));
		count = 1;
		agreement_no = List();
		list_count = 0;
		for each  applicant_val in get_applicants_data.get("data")
		{
			address_api = if(applicant_val.get("Kyc_Address") != null,"Kyc_Address","Primary_Business_Address");
			if(applicant_val.get("Applicants_Type") == "Applicant")
			{
				E_SIGN_PAYLOAD.put("name_of_borrower",applicant_val.get("Full_Name"));
				E_SIGN_PAYLOAD.put("address_of_borrower",applicant_val.get(address_api));
			}
			else if(applicant_val.get("Applicants_Type") == "Co-applicant")
			{
				E_SIGN_PAYLOAD.put("name_of_coborrower" + count,applicant_val.get("Full_Name"));
				E_SIGN_PAYLOAD.put("address_of_coborrower" + count,applicant_val.get(address_api));
				count = count + 1;
			}
			list_count = list_count + 1;
		}
		// 		info list_count;
		E_SIGN_PAYLOAD.put("application_no",get_loan_application.get("Loan_Application_No"));
		pan_val = get_loan_application.get("Entity_PAN");
		//alert need to remove
		// 		pan_val = "EMCPK0939N";
		try 
		{
			Vehicle_no = zoho.crm.searchRecords("VF_Surrogate_Masters","(Pan_No:equals:" + pan_val + ")");
			VF_agreement_no = Vehicle_no.get(0).get("Name");
			Vehicle_no = Vehicle_no.get(0).get("Vehicle_No");
		}
		catch (e)
		{
			Vehicle_no = "XXXXXXXX";
			VF_agreement_no = "XXXXXXXX";
			// 			info e;
		}
		//regis_no_data.get("data").get(0).get("REGD_NO")
		E_SIGN_PAYLOAD.put("agreement_no",ifNull(VF_agreement_no,"XXXXXXXX"));
		E_SIGN_PAYLOAD.put("identity_no",ifNull(Vehicle_no,"XXXXXXXX"));
		// 			info  E_SIGN_PAYLOAD;
		//VF - end
	}
	else if(template_id == "BT-Agreement")
	{
		//BT -Start
		E_SIGN_PAYLOAD = Map();
		E_SIGN_PAYLOAD.put("templateId",get_config_module.get(0).get("Value"));
		E_SIGN_PAYLOAD.put("created_date",zoho.currentdate);
		E_SIGN_PAYLOAD.put("loan_application_no",get_loan_application.get("Loan_Application_No"));
		E_SIGN_PAYLOAD.put("sanctioned_loan_amount",get_loan_application.get("Sanctioned_Loan_Amount"));
		E_SIGN_PAYLOAD.put("applicant_name",get_loan_application.get("Name1"));
		E_SIGN_PAYLOAD.put("designation","CTO");
		E_SIGN_PAYLOAD.put("insurer1_type","Borrower");
		get_recomendation = zoho.crm.searchRecords("Overall_Eligibility","Loan_Application:equals:" + loan_application_id + "");
		Applicant_data = zoho.crm.getRelatedRecords("Contacts","Accounts",loan_application_id);
		get_recomendation_details = zoho.crm.getRecordById("Overall_Eligibility",get_recomendation.get(0).get("id"));
		BT_Transfer = List();
		BT_transfer_final_calc = Map();
		BT_group_applicant = List();
		BT_group_applicant_obj = Map();
		BT_group_applicant_obj.put("text",get_loan_application.get("Name1") + " ( " + "''" + "Borrower" + "''" + " )");
		BT_group_applicant_obj.put("style","b");
		BT_group_applicant.add(BT_group_applicant_obj);
		// Add separator depending on applicant list size
		BT_group_applicant_obj = Map();
		if(Applicant_data.size() > 0)
		{
			BT_group_applicant_obj.put("text","and");
		}
		else
		{
			BT_group_applicant_obj.put("text",",");
		}
		BT_group_applicant_obj.put("style","p");
		BT_group_applicant.add(BT_group_applicant_obj);
		//calling the BT transfer calculation function for remaining amount to be given to the end user
		try 
		{
			BT_USER_CALCULATION = standalone.CSEL_BT_TRANSFER_CALCULATION(loan_application_id);
			// 			info BT_USER_CALCULATION;
			disbursalPaymentDetails = BT_USER_CALCULATION.get("disbursalPaymentDetails");
			BT_transfer_final_calc.put("s_no",1);
			BT_transfer_final_calc.put("bank",get_loan_application.get("Name1"));
			BT_transfer_final_calc.put("account_no",disbursalPaymentDetails.get(0).get("accountNumber"));
			BT_transfer_final_calc.put("bank_name_with_ifsc",disbursalPaymentDetails.get(0).get("bank_name") + ", " + disbursalPaymentDetails.get(0).get("bankIdentificationCode"));
			BT_transfer_final_calc.put("amount",null);
			BT_Transfer.add(BT_transfer_final_calc);
		}
		catch (err)
		{
			// 			info err;
		}
		external_count = 2;
		loan_sanctioned_bank = "";
		actual_bank_count = 1;
		External_total_amount = 0;
		for each  bt_subfom in get_recomendation_details.get("Balance_Transfers")
		{
			BT_Transfer_Child = Map();
			BT_Transfer_Child.put("s_no",external_count);
			BT_Transfer_Child.put("bank",bt_subfom.get("Financier_Name"));
			BT_Transfer_Child.put("account_no",bt_subfom.get("Disbursement_favoring_to"));
			BT_Transfer_Child.put("bank_name_with_ifsc",bt_subfom.get("Financier_Name") + ", " + bt_subfom.get("Disbursement_favoring_to"));
			BT_Transfer_Child.put("amount",bt_subfom.get("Total_Outstanding_Balance_in_Rs"));
			BT_Transfer.add(BT_Transfer_Child);
			actual_bank_count = actual_bank_count + 1;
			loan_sanctioned_bank = loan_sanctioned_bank + bt_subfom.get("Financier_Name") + if(actual_bank_count == get_recomendation_details.get("Balance_Transfers").size() + 1,"",", ");
			external_count = external_count + 1;
			External_total_amount = External_total_amount + bt_subfom.get("Total_Outstanding_Balance_in_Rs");
		}
		E_SIGN_PAYLOAD.put("loan_sanctioned_bank",loan_sanctioned_bank);
		count = 1;
		// 		combined_applicants = get_loan_application.get("Name1") + if(count == Applicant_data.size(),"",", ");
		// 		if
		full_name = "";
		for each  applicant_data in Applicant_data
		{
			if(applicant_data.get("Applicants_Type") == "Co-applicant")
			{
				E_SIGN_PAYLOAD.put("co_applicant" + count + "_name",applicant_data.get("Applicant_Name"));
				E_SIGN_PAYLOAD.put("insurer" + (count + 1) + "_type","Co-Borrower-" + count);
				BT_group_applicant_obj = Map();
				if(count == Applicant_data.size())
				{
					BT_group_applicant_obj.put("text"," ");
					BT_group_applicant_obj.put("style","p");
				}
				else
				{
					BT_group_applicant_obj.put("text",applicant_data.get("Applicant_Name") + " ( " + "''" + "Co-Borrower-" + count + "''" + " )");
					BT_group_applicant_obj.put("style","b");
				}
				BT_group_applicant.add(BT_group_applicant_obj);
			}
			else if(applicant_data.get("Applicants_Type") == "Applicant")
			{
				full_name = ifnull(applicant_data.get("Full_Name"),"");
				full_name = if(applicant_data.get("Constitution_Type") == "Sole Proprietor" && applicant_data.get("Applicant_Sub_Loan_Type") == "BL Non Individual",applicant_data.get("Entity_Name"),full_name);
			}
		}
		E_SIGN_PAYLOAD.put("combined_applicants",combined_applicants);
		//updated BT letter
		E_SIGN_PAYLOAD.put("Total_external_Amount",External_total_amount);
		E_SIGN_PAYLOAD.put("payees",BT_Transfer);
		page_settings = Map();
		productFlag = if(get_loan_application.get("Loan_Product_Type").equalsIgnoreCase("Business Loan"),true,false);
		Sub_Loan_Type = ifnull(get_loan_application.get("Sub_Loan_Type"),"");
		forFlag = if(Sub_Loan_Type.equalsIgnoreCase("BL SENP Individual") && get_loan_application.get("Constitution_Type").equalsIgnoreCase("Sole Proprietor"),false,true);
		page_settings.put("show_footer",productFlag && forFlag);
		E_SIGN_PAYLOAD.put("page-settings",page_settings);
		E_SIGN_PAYLOAD.put("For_Applicant_Value",full_name);
		E_SIGN_PAYLOAD.put("BT_group_applicant",BT_group_applicant);
		info E_SIGN_PAYLOAD;
		// BT - END
	}
	else if(template_id == "Insurance Template")
	{
		// Insurance START
		Applicant_data = zoho.crm.getRelatedRecords("Contacts","Accounts",loan_application_id);
		// 		info Applicant_data;
		Insurance_data = zoho.crm.searchRecords("Post_Sanction","(Loan_Application:equals:" + loan_application_id + ")");
		// 		info Insurance_data;
		Insurer1_name = Insurance_data.get(0).get("Insurer");
		Insurer2_name = Insurance_data.get(0).get("Additional_Insurer");
		bajaj_Insurance1_type = Insurance_data.get(0).get("Insurance_Type");
		E_SIGN_PAYLOAD = Map();
		E_SIGN_PAYLOAD.put("templateId",get_config_module.get(0).get("Value"));
		E_SIGN_PAYLOAD.put("date",zoho.currentdate);
		E_SIGN_PAYLOAD.put("loan_application_number",get_loan_application.get("Loan_Application_No"));
		E_SIGN_PAYLOAD.put("applicant_name",get_loan_application.get("Name1"));
		E_SIGN_PAYLOAD.put("insurer1_type","Applicant");
		count = 1;
		full_name = "";
		for each  applicant_data in Applicant_data
		{
			if(applicant_data.get("Applicants_Type") == "Co-applicant")
			{
				E_SIGN_PAYLOAD.put("co_applicant" + count + "_name",applicant_data.get("Applicant_Name"));
				E_SIGN_PAYLOAD.put("insurer" + (count + 1) + "_type","Co-Applicant-" + count);
				count = count + 1;
			}
			else if(applicant_data.get("Applicants_Type") == "Applicant")
			{
				full_name = ifnull(applicant_data.get("Full_Name"),"");
				full_name = if(applicant_data.get("Constitution_Type") == "Sole Proprietor" && applicant_data.get("Applicant_Sub_Loan_Type") == "BL Non Individual",applicant_data.get("Entity_Name"),full_name);
			}
		}
		// 		info count;
		// 		if(!get_loan_application.get("Facility_Type").equalsIgnoreCase("Term Loan"))
		// 		{
		insurer1_display = "";
		insurer2_display = "";
		insurer_name_list = get_config_module.get(0).get("Input_JSON").toJSONList();
		//Insurer Name - 
		insurer1_display = insurer_name_list.getJSON(Insurer1_name);
		insurer2_display = insurer_name_list.getJSON(Insurer2_name);
		//Insurance type - 
		life_insurance_display = if(Insurer1_name == "Bajaj Life",insurer_name_list.get(1).getJSON(Insurer1_name).toJSONList().getJSON(bajaj_Insurance1_type),insurer_name_list.get(1).getJSON(Insurer1_name).getJSON("Value"));
		additional_insurance_display = insurer_name_list.get(1).getJSON(Insurer2_name).getJSON("Value");
		E_SIGN_PAYLOAD.put("insurer1_name",insurer1_display);
		E_SIGN_PAYLOAD.put("insurer2_name",insurer2_display);
		// 		}
		// 		else
		// 		{
		// 			E_SIGN_PAYLOAD.put("insurer1_name",if(Insurer1_name.containsIgnoreCase("HDFC"),"HDFC Life Insurance Company Limited",if(Insurer1_name.containsIgnoreCase("ICICI"),"ICICI Prudential Life Insurance Company Limited","Bajaj Allianz Life Insurance Company Limited")));
		// 			E_SIGN_PAYLOAD.put("insurer2_name",if(Insurer2_name.containsIgnoreCase("CHOLA MS"),"Cholamandalam MS General Insurance Company Limited",""));
		// 		}
		insurance_checked_val = if(get_post_sanction.get(0).get("Sum_Assured_Credit") > 0,"checked","");
		chola_insurance_checked_val = if(get_post_sanction.get(0).get("Chola_MS_Sum_Assured_Credit") > 0,"checked","");
		if(get_loan_application.get("Loan_Product_Type") == "Business Loan" && get_loan_application.get("Type_of_Employement") == "Non Sole Proprietor")
		{
			E_SIGN_PAYLOAD.put("insurer1_applicant","");
			E_SIGN_PAYLOAD.put("insurer1_coapplicant",insurance_checked_val);
			E_SIGN_PAYLOAD.put("insurer1_co_applicant_names",Insurance_data.get(0).get("Policy_Holder_Name"));
			E_SIGN_PAYLOAD.put("insurer2_applicant","");
			E_SIGN_PAYLOAD.put("insurer2_coapplicant",chola_insurance_checked_val);
			E_SIGN_PAYLOAD.put("insurer2_co_applicant_names",Insurance_data.get(0).get("Policy_Holder_Name"));
		}
		else
		{
			info Insurance_data;
			// M Izzath Suhail Joint Ins template
			info Insurance_data.get(0).get("Primary_Insurance_Policy_Holder");
			info Insurance_data.get(0).get("Joint_Life_insurance");
			joint_flag = Insurance_data.get(0).get("Joint_Life_insurance");
			Prim_pol_holdid = Insurance_data.get(0).get("Primary_Insurance_Policy_Holder").get("id");
			info Prim_pol_holdid;
			info insurance_checked_val;
			info joint_flag;
			// 			joint_flag ="No";
			if(joint_flag == "No")
			{
				query_1 = "select Applicants_Type,id from Contacts where id = '" + Prim_pol_holdid + "'";
				// 	info query_1;
				queryMap = Map();
				queryMap.put("select_query",query_1);
				extra_data = invokeurl
				[
					url :"https://www.zohoapis.in/crm/v8/coql"
					type :POST
					parameters:queryMap.toString()
					connection:"zohocrmall"
				];
				info extra_data;
				info insurance_checked_val;
				type_of_app = extra_data.get("data").get(0).get("Applicants_Type");
				if(type_of_app == "Applicant")
				{
					E_SIGN_PAYLOAD.put("insurer1_applicant","checked");
					E_SIGN_PAYLOAD.put("insurer1_coapplicant","");
				}
				else
				{
					E_SIGN_PAYLOAD.put("insurer1_applicant","");
					E_SIGN_PAYLOAD.put("insurer1_coapplicant","checked");
				}
			}
			else
			{
				info insurance_checked_val;
				E_SIGN_PAYLOAD.put("insurer1_applicant","checked");
				E_SIGN_PAYLOAD.put("insurer1_coapplicant","checked");
			}
			// M Izzath Suhail Joint Ins template end
			// 			E_SIGN_PAYLOAD.put("insurer1_applicant",insurance_checked_val);
			// 			E_SIGN_PAYLOAD.put("insurer1_coapplicant","");
			E_SIGN_PAYLOAD.put("insurer1_co_applicant_names","");
			E_SIGN_PAYLOAD.put("insurer2_applicant",chola_insurance_checked_val);
			E_SIGN_PAYLOAD.put("insurer2_coapplicant","");
			E_SIGN_PAYLOAD.put("insurer2_co_applicant_names","");
			info E_SIGN_PAYLOAD;
		}
		E_SIGN_PAYLOAD.put("insurer1_facility",life_insurance_display);
		E_SIGN_PAYLOAD.put("insurer2_facility",additional_insurance_display);
		// Insurance END
		page_settings = Map();
		productFlag = if(get_loan_application.get("Loan_Product_Type").equalsIgnoreCase("Business Loan"),true,false);
		Sub_Loan_Type = ifnull(get_loan_application.get("Sub_Loan_Type"),"");
		forFlag = if(Sub_Loan_Type.equalsIgnoreCase("BL SENP Individual") && get_loan_application.get("Constitution_Type").equalsIgnoreCase("Sole Proprietor"),false,true);
		page_settings.put("show_footer",productFlag && forFlag);
		E_SIGN_PAYLOAD.put("page-settings",page_settings);
		E_SIGN_PAYLOAD.put("For_Applicant_Value",full_name);
		// 		info E_SIGN_PAYLOAD;
	}
	// 	info E_SIGN_PAYLOAD;
	GEMERATE_E_SIGN_ADDITIONAL_DOC_responce = standalone.CSEL_GENERIC_API_CALL(Generate_URL,E_SIGN_PAYLOAD.tomap());
	info GEMERATE_E_SIGN_ADDITIONAL_DOC_responce;
	DMS_ID = GEMERATE_E_SIGN_ADDITIONAL_DOC_responce.getJSON("error").getJSON("data").getJSON("dmsId");
	info DMS_ID;
}
catch (e)
{
	loggermap1 = Map();
	loggermap1.put("Request_Time",zoho.currenttime);
	loggermap1.put("API","CSEL_E_SIGN_JSON_PAYLOAD");
	loggermap1.put("Name","E-Sign-Payload");
	loggermap1.put("Deluge_Function_Name","CSEL_E_SIGN_JSON_PAYLOAD - standlone");
	loggermap1.put("Loan_Application",loan_application_id);
	loggermap1.put("Loan_Application_ID",loan_application_id.tostring());
	loggermap1.put("API_Call_Status","Failed");
	loggermap1.put("Application_Number",get_loan_application.getJSON("Loan_Application_No"));
	loggermap1.put("Request",template_id);
	loggermap1.put("Response",e.tostring());
	info zoho.crm.createRecord("Logger",loggermap1,{"trigger":{"workflow"}});
	info e.tostring();
}
return DMS_ID;
}
